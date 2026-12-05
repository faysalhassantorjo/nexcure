import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Publication, PublicationType } from '@/src/types/research';
import { SearchInput } from '@/src/components/common/SearchInput';
import { Button } from '@/src/components/common/Button';
import { Modal } from '@/src/components/common/Modal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { useToast } from '@/src/components/common/Toast';

const PUBLICATION_TYPES: PublicationType[] = [
  'Journal Article',
  'Conference Paper',
  'Preprint',
  'Book Chapter',
  'Dataset',
  'Other Research Output',
];

export function PortalPublicationsPage() {
  const {
    publications,
    researchAreas,
    researchers,
    projects,
    currentUser,
    isMemberGroup,
    canCreatePublication,
    canEditPublication,
    canDeletePublication,
    getResearchAreaById,
    getResearcherById,
    createPublication,
    updatePublication,
    deletePublication,
  } = useLabData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [filterArea, setFilterArea] = useState('all');
  const [filterType, setFilterType] = useState<'all' | PublicationType>('all');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPub, setEditingPub] = useState<Publication | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<PublicationType>('Journal Article');
  const [areaId, setAreaId] = useState(researchAreas[0]?.id ?? 'area-aiml');
  const [venue, setVenue] = useState('');
  const [year, setYear] = useState('2026');
  const [doi, setDoi] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [abstract, setAbstract] = useState('');
  const [authorIds, setAuthorIds] = useState<string[]>([]);
  const [externalAuthorsText, setExternalAuthorsText] = useState('');
  const [projectIds, setProjectIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingPub(null);
    setTitle('');
    setType('Journal Article');
    setAreaId(currentUser.divisionAreaId || researchAreas[0]?.id || 'area-aiml');
    setVenue('');
    setYear('2026');
    setDoi('');
    setExternalUrl('https://nexcure-lab.org/repository/');
    setAbstract('');
    setAuthorIds([currentUser.id]);
    setExternalAuthorsText('');
    setProjectIds([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (pub: Publication) => {
    setEditingPub(pub);
    setTitle(pub.title);
    setType(pub.type);
    setAreaId(pub.researchAreaId);
    setVenue(pub.venue);
    setYear(String(pub.year));
    setDoi(pub.doi ?? '');
    setExternalUrl(pub.externalUrl);
    setAbstract(pub.abstract);
    setAuthorIds(pub.authorIds);
    setExternalAuthorsText((pub.externalAuthors ?? []).join(', '));
    setProjectIds(pub.projectIds);
    setFormError(null);
    setModalOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((p) => {
      if (filterArea !== 'all' && p.researchAreaId !== filterArea) return false;
      if (filterType !== 'all' && p.type !== filterType) return false;
      if (q) {
        const authors = p.authorIds
          .map((id) => getResearcherById(id)?.name ?? '')
          .join(' ')
          .toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.venue.toLowerCase().includes(q) ||
          authors.includes(q) ||
          (p.doi?.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [publications, filterArea, filterType, query, getResearcherById]);

  const toggleAuthor = (id: string) => {
    setAuthorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleProject = (id: string) => {
    setProjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSavePublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setFormError('Please enter a publication title (at least 4 characters).');
      return;
    }
    if (!venue.trim()) {
      setFormError('Please enter a journal, conference, preprint server, or repository venue.');
      return;
    }
    if (authorIds.length === 0 && !externalAuthorsText.trim()) {
      setFormError('Select at least one NexCure author or list external co-authors.');
      return;
    }
    if (!externalUrl.trim()) {
      setFormError('Provide a publication or repository URL.');
      return;
    }

    const parsedExternalAuthors = externalAuthorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Omit<Publication, 'id'> = {
      title: title.trim(),
      type,
      researchAreaId: areaId,
      venue: venue.trim(),
      year: Number(year) || 2026,
      doi: doi.trim() || undefined,
      externalUrl: externalUrl.trim(),
      abstract: abstract.trim() || `${title.trim()} — published in ${venue.trim()}.`,
      authorIds,
      externalAuthors: parsedExternalAuthors.length > 0 ? parsedExternalAuthors : undefined,
      projectIds,
      isDemoRecord: false,
    };

    if (editingPub) {
      updatePublication(editingPub.id, payload);
      showToast({
        variant: 'success',
        title: 'Publication updated',
        description: 'Record updated in the repository and researcher portfolios.',
      });
    } else {
      createPublication(payload);
      showToast({
        variant: 'success',
        title: 'Publication created',
        description: 'Added to the public Publications directory and linked portfolios.',
      });
    }

    setModalOpen(false);
    setEditingPub(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#28312D]">Publications Repository</h1>
          <p className="text-sm text-[#69736D] mt-1">
            Create and maintain manuscripts, conference proceedings, preprints, and datasets linked
            to researchers and projects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button to="/publications" variant="secondary" size="sm">
            <span>Public Directory</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
          {canCreatePublication && (
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              <span>New Publication</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 flex flex-col md:flex-row flex-wrap items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search title, author, venue, or DOI..."
            label="Search portal publications"
            className="w-full sm:w-64"
          />

          <select
            aria-label="Filter publications by research domain"
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
          >
            <option value="all">All Research Domains</option>
            {researchAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.shortTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter publications by type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | PublicationType)}
            className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
          >
            <option value="all">All Output Types</option>
            {PUBLICATION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs text-[#69736D] tabular-nums whitespace-nowrap">
          {items.length} {items.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {/* Table */}
      {items.length === 0 ? (
        <EmptyState
          title="No publications match your filters"
          description={
            isMemberGroup
              ? 'Clear search or filter controls to view archived publications.'
              : 'Clear search or filters, or create a new publication entry.'
          }
          actionLabel={canCreatePublication ? 'New Publication' : 'Reset Filters'}
          onAction={
            canCreatePublication
              ? openCreateModal
              : () => {
                  setQuery('');
                  setFilterArea('all');
                  setFilterType('all');
                }
          }
        />
      ) : (
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                  <th className="py-3 px-5">Title &amp; Authors</th>
                  <th className="py-3 px-4 whitespace-nowrap">Type &amp; Year</th>
                  <th className="py-3 px-4 whitespace-nowrap">Research Domain</th>
                  <th className="py-3 px-4 whitespace-nowrap">Identifier</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E3] text-sm">
                {items.map((pub) => {
                  const internalNames = pub.authorIds
                    .map((id) => getResearcherById(id)?.name)
                    .filter((n): n is string => Boolean(n));
                  const allAuthors = [...internalNames, ...(pub.externalAuthors ?? [])].join(', ');
                  const editable = canEditPublication(pub);
                  const deletable = canDeletePublication(pub);

                  return (
                    <tr key={pub.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3.5 px-5 min-w-[240px] max-w-[380px]">
                        <p className="font-medium text-[#28312D] leading-snug">{pub.title}</p>
                        <p className="text-xs text-[#69736D] mt-0.5 truncate">
                          {allAuthors || '—'}
                        </p>
                        <p className="text-[11px] text-[#8A928D] italic mt-0.5 truncate">
                          {pub.venue}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="text-xs text-[#24352F] font-medium">{pub.type}</p>
                        <p className="text-[11px] font-mono tabular-nums text-[#69736D] mt-0.5">
                          {pub.year}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#69736D] whitespace-nowrap">
                        {getResearchAreaById(pub.researchAreaId)?.shortTitle}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-[#8A928D] whitespace-nowrap max-w-[160px]">
                        <a
                          href={pub.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={pub.doi ?? pub.externalUrl}
                          className="inline-flex items-center gap-1 text-[#24352F] hover:underline max-w-full"
                        >
                          <span className="truncate">{pub.doi ?? 'View Link'}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEditModal(pub)}
                              aria-label={`Edit ${pub.title}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#24352F] bg-[#E9EEEA] border border-[#D4DDD6] rounded-[6px] hover:bg-[#DCE5DE]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(pub.id)}
                              aria-label={`Delete ${pub.title}`}
                              className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] rounded-[6px] hover:bg-[#F5EBEB] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Publication Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPub(null);
        }}
        title={editingPub ? 'Edit Publication Record' : 'Create Publication Record'}
        subtitle="Published entries automatically index across researcher portfolios and the public publications archive."
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSavePublication} className="space-y-4">
          <div>
            <label htmlFor="pub-title" className="block text-xs font-medium text-[#28312D] mb-1">
              Publication Title
            </label>
            <input
              id="pub-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Distribution-Free Calibration in Longitudinal ICU Triage"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pub-type" className="block text-xs font-medium text-[#28312D] mb-1">
                Output Type
              </label>
              <select
                id="pub-type"
                value={type}
                onChange={(e) => setType(e.target.value as PublicationType)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
              >
                {PUBLICATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pub-area" className="block text-xs font-medium text-[#28312D] mb-1">
                Research Domain
              </label>
              <select
                id="pub-area"
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
              >
                {researchAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pub-year" className="block text-xs font-medium text-[#28312D] mb-1">
                Publication Year
              </label>
              <input
                id="pub-year"
                type="number"
                min={2015}
                max={2035}
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm font-mono tabular-nums text-[#28312D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pub-venue" className="block text-xs font-medium text-[#28312D] mb-1">
                Venue / Journal / Conference
              </label>
              <input
                id="pub-venue"
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g., Nature Digital Medicine / NeurIPS / arXiv"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pub-doi" className="block text-xs font-medium text-[#28312D] mb-1">
                DOI (Optional)
              </label>
              <input
                id="pub-doi"
                type="text"
                value={doi}
                onChange={(e) => setDoi(e.target.value)}
                placeholder="e.g., 10.1038/s41746-026-0001-x"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm font-mono text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pub-url" className="block text-xs font-medium text-[#28312D] mb-1">
              Published / Repository URL
            </label>
            <input
              id="pub-url"
              type="url"
              required
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          {/* Author Picker */}
          <div className="border border-[#E3E7E3] rounded-[10px] bg-[#FAFBF9] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#28312D]">
                NexCure Authors ({authorIds.length} selected)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
              {researchers.map((r) => {
                const checked = authorIds.includes(r.id);
                return (
                  <label
                    key={r.id}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#E9EEEA] border-[#24352F] text-[#24352F] font-medium'
                        : 'bg-white border-[#E3E7E3] text-[#28312D] hover:bg-[#F6F7F5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAuthor(r.id)}
                      className="accent-[#24352F]"
                    />
                    <span className="truncate">{r.name}</span>
                  </label>
                );
              })}
            </div>
            <div>
              <label
                htmlFor="pub-ext-authors"
                className="block text-[11px] font-medium text-[#69736D] mb-1"
              >
                External Co-Authors (comma-separated, optional)
              </label>
              <input
                id="pub-ext-authors"
                type="text"
                value={externalAuthorsText}
                onChange={(e) => setExternalAuthorsText(e.target.value)}
                placeholder="e.g., Dr. M. Rossi, Prof. A. Tan"
                className="w-full h-9 px-3 bg-white border border-[#E3E7E3] rounded-[6px] text-xs text-[#28312D] focus:border-[#24352F] focus:outline-none"
              />
            </div>
          </div>

          {/* Linked Projects Picker */}
          <div className="border border-[#E3E7E3] rounded-[10px] bg-[#FAFBF9] p-3.5 space-y-2">
            <span className="text-xs font-medium text-[#28312D] block">
              Linked Research Projects ({projectIds.length} selected)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-1">
              {projects.map((proj) => {
                const checked = projectIds.includes(proj.id);
                return (
                  <label
                    key={proj.id}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#E9EEEA] border-[#24352F] text-[#24352F]'
                        : 'bg-white border-[#E3E7E3] text-[#28312D] hover:bg-[#F6F7F5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleProject(proj.id)}
                      className="accent-[#24352F]"
                    />
                    <span className="font-mono text-[11px] text-[#69736D] shrink-0">
                      {proj.code}
                    </span>
                    <span className="truncate">{proj.title}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="pub-abstract" className="block text-xs font-medium text-[#28312D] mb-1">
              Abstract / Summary
            </label>
            <textarea
              id="pub-abstract"
              rows={3}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Summary of scientific contribution and main findings..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          {formError && <p className="text-xs text-[#8C3B3B]">{formError}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setModalOpen(false);
                setEditingPub(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingPub ? 'Save Publication' : 'Create Publication'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal
        open={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete Publication Record"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#69736D] mb-5">
          Remove this publication record from the repository? This will also remove it from linked
          researcher portfolios.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirmDeleteId) {
                deletePublication(confirmDeleteId);
                showToast({ variant: 'info', title: 'Publication deleted' });
              }
              setConfirmDeleteId(null);
            }}
          >
            Delete Record
          </Button>
        </div>
      </Modal>
    </div>
  );
}
