import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Lock, Plus, Trash2 } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { getDivisionIcon } from '@/src/components/cards/ResearchAreaCard';
import { Button } from '@/src/components/common/Button';
import { Modal } from '@/src/components/common/Modal';
import { useToast } from '@/src/components/common/Toast';
import { DJANGO_GROUP_PERMISSIONS, DjangoPermissionCodename, SystemGroup } from '@/src/types/research';

export function PortalResearchAreasPage() {
  const {
    researchAreas,
    canCreateDomain,
    canDeleteDomain,
    isMemberGroup,
    getProjectsByArea,
    getResearchersByArea,
    createResearchArea,
    deleteResearchArea,
  } = useLabData();
  const { showToast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [focusAreasRaw, setFocusAreasRaw] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const deleteTarget = deleteTargetId
    ? researchAreas.find((a) => a.id === deleteTargetId)
    : undefined;

  const openCreateModal = () => {
    if (!canCreateDomain) return;
    setTitle('');
    setShortTitle('');
    setSummary('');
    setFocusAreasRaw('');
    setError(null);
    setCreateOpen(true);
  };

  const handleCreateDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a research domain title (at least 3 characters).');
      return;
    }
    if (summary.trim().length < 10) {
      setError('Please provide a concise summary (at least 10 characters).');
      return;
    }

    const focusAreaTitles = focusAreasRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = createResearchArea({
      title,
      shortTitle,
      summary,
      focusAreaTitles,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setCreateOpen(false);
    showToast({
      variant: 'success',
      title: 'Research domain added',
      description: `${res.area.title} is now available across the lab directory.`,
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const res = deleteResearchArea(deleteTargetId);
    if (!res.ok) {
      showToast({
        variant: 'error',
        title: 'Cannot delete domain',
        description: res.error,
      });
    } else {
      showToast({
        variant: 'info',
        title: 'Research domain deleted',
        description: `${deleteTarget?.title ?? 'Domain'} removed from directory.`,
      });
    }
    setDeleteTargetId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#28312D]">
            Research Domains
          </h1>
          <p className="text-sm text-[#69736D] mt-0.5">
            {canDeleteDomain
              ? 'Full Admin control: create, browse, and remove interdisciplinary research domains.'
              : canCreateDomain
              ? 'Researchers system role can create new research domains; Admin manages deletion.'
              : 'Browse interdisciplinary research domains across NexCure Research Lab.'}
          </p>
        </div>
        {canCreateDomain && (
          <Button type="button" variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            <span>New Research Domain</span>
          </Button>
        )}
      </div>

      {isMemberGroup && (
        <div className="bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px] px-4 py-3 flex items-center gap-2.5 text-xs text-[#69736D]">
          <Lock className="w-4 h-4 shrink-0 text-[#24352F]" />
          <span>
            Members system role: you can browse research domains and request to join projects from
            Research Projects. Creating or deleting domains requires Researchers or Admin role
            permissions.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {researchAreas.map((area) => {
          const projs = getProjectsByArea(area.id);
          const people = getResearchersByArea(area.id);
          const Icon = getDivisionIcon(area);
          return (
            <div
              key={area.id}
              className="group bg-white border border-[#E3E7E3] rounded-[12px] p-5 flex flex-col justify-between gap-4 hover:border-[#24352F] hover:shadow-[0_6px_18px_rgba(36,53,47,0.08)] transition-all duration-150"
            >
              <div className="flex items-start gap-3.5">
                <Link
                  to={`/research/${area.slug}`}
                  aria-label={`Open ${area.title}`}
                  className="w-11 h-11 rounded-[10px] bg-[#E9EEEA] text-[#24352F] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
                >
                  <Icon className="w-5 h-5" strokeWidth={1.65} />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/research/${area.slug}`}
                      className="text-[15px] font-semibold text-[#28312D] hover:text-[#24352F] leading-snug line-clamp-2 transition-colors"
                    >
                      {area.title}
                    </Link>
                    {canDeleteDomain && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(area.id)}
                        aria-label={`Delete ${area.title}`}
                        title="Delete Research Domain (Admin)"
                        className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] hover:bg-[#F5EBEB] rounded-[6px] transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#69736D] line-clamp-2 leading-relaxed">
                    {area.summary}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E3E7E3]/80 flex items-center justify-between gap-2">
                <span className="text-xs text-[#69736D] tabular-nums">
                  {projs.length} {projs.length === 1 ? 'project' : 'projects'} · {people.length}{' '}
                  {people.length === 1 ? 'researcher' : 'researchers'}
                </span>
                <Link
                  to={`/research/${area.slug}`}
                  aria-label={`View ${area.title}`}
                  className="w-6 h-6 rounded-full bg-[#E9EEEA] text-[#24352F] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Research Domain Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Research Domain"
        subtitle="Add a research domain for organizing projects, researchers, and publications."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleCreateDomain} className="space-y-4">
          {error && (
            <div className="bg-[#FAF1EE] border border-[#E7CDC6] rounded-[8px] px-3.5 py-2.5 text-xs text-[#7F3D31]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="domain-title" className="block text-xs font-medium text-[#28312D] mb-1">
              Domain Title <span className="text-[#7F3D31]">*</span>
            </label>
            <input
              id="domain-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Synthetic Biology & Cellular Circuits"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="domain-short" className="block text-xs font-medium text-[#28312D] mb-1">
              Short Label <span className="text-[#8A928D] font-normal">(optional)</span>
            </label>
            <input
              id="domain-short"
              type="text"
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
              placeholder="e.g., Synthetic Biology"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="domain-summary"
              className="block text-xs font-medium text-[#28312D] mb-1"
            >
              Summary <span className="text-[#7F3D31]">*</span>
            </label>
            <textarea
              id="domain-summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise overview of the scientific scope and methods covered by this domain."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
              required
            />
          </div>

          <div>
            <label htmlFor="domain-focus" className="block text-xs font-medium text-[#28312D] mb-1">
              Focus Areas{' '}
              <span className="text-[#8A928D] font-normal">(optional, comma-separated)</span>
            </label>
            <input
              id="domain-focus"
              type="text"
              value={focusAreasRaw}
              onChange={(e) => setFocusAreasRaw(e.target.value)}
              placeholder="e.g., Gene Circuits, Protein Design, Metabolic Modeling"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-[#E3E7E3] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create Domain
            </Button>
          </div>
        </form>
      </Modal>

      {/* Admin Delete Research Domain Confirmation Modal */}
      <Modal
        open={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        title="Delete Research Domain"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#69736D] leading-relaxed mb-5">
          Remove <span className="font-medium text-[#28312D]">{deleteTarget?.title}</span> from the
          system? Domains with existing linked projects cannot be deleted until projects are
          reassigned or removed.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setDeleteTargetId(null)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleConfirmDelete}>
            Delete Domain
          </Button>
        </div>
      </Modal>
    </div>
  );
}

const PERMISSION_LABELS: Array<{ codename: DjangoPermissionCodename; label: string }> = [
  { codename: 'add_researchdomain', label: 'Create Research Domain' },
  { codename: 'delete_researchdomain', label: 'Delete Research Domain' },
  { codename: 'add_project', label: 'Create Research Project' },
  { codename: 'change_project', label: 'Edit Led Projects & Team' },
  { codename: 'delete_project', label: 'Delete Research Project' },
  { codename: 'approve_join_request', label: 'Approve / Decline Join Requests' },
  { codename: 'request_join_project', label: 'Request to Join Project' },
  { codename: 'add_publication', label: 'Add / Edit Publications' },
  { codename: 'delete_publication', label: 'Delete Any Publication' },
  { codename: 'change_user_group', label: 'Manage System & Organizational Roles' },
];

const GROUPS: SystemGroup[] = ['Admin', 'Researchers', 'Members'];

export function PortalSettingsPage() {
  const { currentUser, setCurrentUserId } = useLabData();
  const { showToast } = useToast();
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [reviewAlerts, setReviewAlerts] = useState(true);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#28312D]">
          System Roles &amp; Settings
        </h1>
        <p className="text-sm text-[#69736D] mt-1">
          Inspect system role permissions (powered by Django Groups &amp; Permissions) and switch
          active accounts.
        </p>
      </div>

      <section className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-5">
        <div className="pb-3 border-b border-[#E3E7E3]">
          <h2 className="text-base font-medium text-[#28312D]">Active System Role Account</h2>
          <p className="text-xs text-[#69736D] mt-1 leading-relaxed">
            Switch between System Role accounts (<span className="font-mono">Admin</span>,{' '}
            <span className="font-mono">Researchers</span>,{' '}
            <span className="font-mono">Members</span>) to verify role-based UI controls.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'res-henrik',
              name: 'Dr. Henrik Lindqvist',
              group: 'Admin',
              tier: 'All domain, project, user & delete authorities',
            },
            {
              id: 'res-amara',
              name: 'Dr. Amara Okafor',
              group: 'Researchers',
              tier: 'Create domains/projects, manage led teams & join requests',
            },
            {
              id: 'res-samuel',
              name: 'Samuel Chen',
              group: 'Members',
              tier: 'Browse projects & submit join requests only',
            },
          ].map((user) => {
            const active = currentUser.id === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  setCurrentUserId(user.id);
                  showToast({
                    variant: 'info',
                    title: `Switched to ${user.group} group (${user.name})`,
                  });
                }}
                className={`p-4 text-left rounded-[10px] border transition-colors ${
                  active
                    ? 'bg-[#E9EEEA] border-[#24352F] text-[#24352F]'
                    : 'bg-[#F6F7F5] border-[#E3E7E3] text-[#28312D] hover:bg-white'
                }`}
              >
                <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#24352F]">
                  {user.group}
                </p>
                <p className="text-sm font-medium mt-1">{user.name}</p>
                <p className="text-xs text-[#69736D] mt-1 leading-snug">{user.tier}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E3E7E3]">
          <h2 className="text-base font-medium text-[#28312D]">
            System Roles &amp; Permissions Matrix
          </h2>
          <p className="text-xs text-[#69736D] mt-0.5">
            Default DRF <span className="font-mono">auth.Group</span> capability mapping enforced
            across the portal.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                <th className="py-3 px-6">Permission</th>
                {GROUPS.map((g) => (
                  <th key={g} className="py-3 px-4 text-center whitespace-nowrap">
                    {g}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E3] text-xs">
              {PERMISSION_LABELS.map((perm) => (
                <tr key={perm.codename} className="hover:bg-[#FAFBF9]">
                  <td className="py-3 px-6">
                    <p className="font-medium text-[#28312D]">{perm.label}</p>
                    <p className="font-mono text-[11px] text-[#8A928D]">{perm.codename}</p>
                  </td>
                  {GROUPS.map((group) => {
                    const granted = DJANGO_GROUP_PERMISSIONS[group].includes(perm.codename);
                    return (
                      <td key={group} className="py-3 px-4 text-center">
                        {granted ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-[6px] bg-[#E8F0EB] text-[#264D3A]">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="text-[#8A928D]">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
        <h2 className="text-base font-medium text-[#28312D] pb-3 border-b border-[#E3E7E3]">
          Notification Preferences
        </h2>
        <label className="flex items-center justify-between gap-4 text-sm text-[#28312D]">
          <span>Weekly milestone and publication digest</span>
          <input
            type="checkbox"
            checked={digestEnabled}
            onChange={(e) => {
              setDigestEnabled(e.target.checked);
              showToast({ variant: 'success', title: 'Digest preference updated' });
            }}
          />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm text-[#28312D]">
          <span>Project join request &amp; review alerts</span>
          <input
            type="checkbox"
            checked={reviewAlerts}
            onChange={(e) => {
              setReviewAlerts(e.target.checked);
              showToast({ variant: 'success', title: 'Alert preference updated' });
            }}
          />
        </label>
      </section>
    </div>
  );
}
