import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Trash2, ExternalLink, Lock, Save, Pencil, UserPlus, Check, X } from 'lucide-react';
import { ProjectTeamMemberDraft, useLabData } from '@/src/hooks/useLabData';
import {
  ProjectRoleType,
  ProjectStatus,
  PublishedLink,
} from '@/src/types/research';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { Button } from '@/src/components/common/Button';
import { Modal } from '@/src/components/common/Modal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { MarkdownEditor } from '@/src/components/common/MarkdownEditor';
import { MarkdownContent } from '@/src/components/common/MarkdownContent';
import { ProjectTeamBuilder } from '@/src/components/portal/ProjectTeamBuilder';
import { useToast } from '@/src/components/common/Toast';

export function PortalProjectManagePage() {
  const { id } = useParams<{ id: string }>();
  const {
    researchers,
    isAdmin,
    getProjectById,
    getResearchAreaById,
    getResearcherById,
    getProjectMembers,
    getJoinRequestsForProject,
    getPendingJoinRequestForUserProject,
    isProjectMember,
    canEditProject,
    canManageJoinRequests,
    updateProject,
    updateProjectStatus,
    setProjectTeam,
    assignProjectMember,
    updateProjectMember,
    removeProjectMember,
    addPublishedLink,
    removePublishedLink,
    submitJoinRequest,
    resolveJoinRequest,
  } = useLabData();
  const { showToast } = useToast();

  const project = id ? getProjectById(id) : undefined;

  const [editOpen, setEditOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Markdown details editor state
  const [detailsDraft, setDetailsDraft] = useState(project?.detailsMarkdown ?? '');

  // Header metadata + team edit modal
  const [formTitle, setFormTitle] = useState(project?.title ?? '');
  const [formAbstract, setFormAbstract] = useState(project?.abstract ?? '');
  const [formTeam, setFormTeam] = useState<ProjectTeamMemberDraft[]>([]);

  // Published link modal
  const [pubTitle, setPubTitle] = useState('');
  const [pubVenue, setPubVenue] = useState('');
  const [pubUrl, setPubUrl] = useState('');
  const [pubType, setPubType] = useState<PublishedLink['type']>('Journal');
  const [pubYear, setPubYear] = useState('2026');
  const [pubDoi, setPubDoi] = useState('');

  // Member assignment / edit modal
  const [editingMembershipId, setEditingMembershipId] = useState<string | null>(null);
  const [memberId, setMemberId] = useState(researchers[0]?.id ?? '');
  const [memberRole, setMemberRole] = useState<ProjectRoleType>('Contributor');
  const [memberTask, setMemberTask] = useState('');

  // Join Request Modal (for Members / non-member Researchers)
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinRole, setJoinRole] = useState<ProjectRoleType>('Contributor');
  const [joinMessage, setJoinMessage] = useState('');

  useEffect(() => {
    if (project) {
      setDetailsDraft(project.detailsMarkdown);
      setFormTitle(project.title);
      setFormAbstract(project.abstract);
    }
  }, [project]);

  if (!project) {
    return (
      <EmptyState
        title="Project workspace not found"
        description="The requested project ID does not exist."
        actionLabel="Back to Projects"
        onAction={() => window.history.back()}
      />
    );
  }

  const area = getResearchAreaById(project.researchAreaId);
  const editable = canEditProject(project.id);
  const canReviewJoin = canManageJoinRequests(project.id);
  const alreadyMember = isProjectMember(project.id);
  const pendingJoin = getPendingJoinRequestForUserProject(project.id);
  const projectJoinRequests = getJoinRequestsForProject(project.id).filter(
    (jr) => jr.status === 'Pending'
  );
  const members = getProjectMembers(project.id);
  const detailsDirty = detailsDraft !== project.detailsMarkdown;

  const handleSaveDetails = () => {
    if (!editable) return;
    updateProject(project.id, { detailsMarkdown: detailsDraft });
    showToast({
      variant: 'success',
      title: 'Project details saved',
      description: 'Updated Markdown documentation is live on the public project dossier.',
    });
  };

  const handleSaveHeader = (e: React.FormEvent) => {
    e.preventDefault();
    updateProject(project.id, {
      title: formTitle.trim(),
      abstract: formAbstract.trim(),
    });
    if (formTeam.length > 0) {
      setProjectTeam(project.id, formTeam);
    }
    showToast({ variant: 'success', title: 'Project summary & team updated' });
    setEditOpen(false);
  };

  const handleAddPublishedLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim() || !pubVenue.trim() || !pubUrl.trim()) return;
    addPublishedLink(project.id, {
      title: pubTitle.trim(),
      venue: pubVenue.trim(),
      url: pubUrl.trim(),
      type: pubType,
      year: Number(pubYear) || undefined,
      doi: pubDoi.trim() || undefined,
    });
    setPubTitle('');
    setPubVenue('');
    setPubUrl('');
    setPubDoi('');
    setLinkModalOpen(false);
    showToast({ variant: 'success', title: 'Published link added' });
  };

  const openAddMemberModal = () => {
    const existingIds = new Set(members.map((m) => m.researcher.id));
    const firstAvailable = researchers.find((r) => !existingIds.has(r.id)) ?? researchers[0];
    setEditingMembershipId(null);
    setMemberId(firstAvailable?.id ?? '');
    setMemberRole('Contributor');
    setMemberTask('');
    setMemberModalOpen(true);
  };

  const openEditMemberModal = (membership: (typeof members)[number]) => {
    setEditingMembershipId(membership.id);
    setMemberId(membership.researcher.id);
    setMemberRole(membership.role);
    setMemberTask(membership.task);
    setMemberModalOpen(true);
  };

  const handleAssignMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberTask.trim()) return;
    if (editingMembershipId) {
      updateProjectMember(editingMembershipId, {
        role: memberRole,
        task: memberTask.trim(),
      });
      showToast({ variant: 'success', title: 'Member role & task updated' });
    } else {
      assignProjectMember(project.id, memberId, memberRole, memberTask.trim());
      showToast({ variant: 'success', title: 'Team member assigned' });
    }
    setMemberModalOpen(false);
    setEditingMembershipId(null);
  };

  const handleSubmitJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitJoinRequest({
      projectId: project.id,
      requestedRole: joinRole,
      message: joinMessage,
    });
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Request failed', description: res.error });
      return;
    }
    showToast({
      variant: 'success',
      title: 'Join request submitted',
      description: 'Project leads and Admin can now review your request.',
    });
    setJoinOpen(false);
    setJoinMessage('');
  };

  return (
    <div className="space-y-6">
      {!editable && (
        <div className="bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#69736D]">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 shrink-0 text-[#24352F]" />
            <span>
              Read-only workspace: Only users in the Admin group or this project&rsquo;s Principal Investigator / Research Lead (Researchers) may edit project content.
            </span>
          </div>
          {!alreadyMember &&
            (pendingJoin ? (
              <span className="px-2.5 py-1 text-[11px] font-medium bg-[#F5EFE4] text-[#78541F] border border-[#E8D9BE] rounded-[6px] whitespace-nowrap shrink-0 self-start sm:self-auto">
                Join Request Pending
              </span>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setJoinOpen(true)}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Request to Join</span>
              </Button>
            ))}
        </div>
      )}

      {/* Header */}
      <section className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#69736D]">
              <span className="font-mono tabular-nums">{project.code}</span>
              <span aria-hidden="true">·</span>
              <span>{area?.title}</span>
              <span aria-hidden="true">·</span>
              <StatusBadge status={project.status} />
            </div>
            <h1 className="text-xl sm:text-2xl font-medium text-[#28312D]">{project.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E3E7E3] rounded-[8px] text-[#28312D] hover:bg-[#F0F2EF]"
            >
              <span>Public Dossier</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            {editable && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFormTitle(project.title);
                  setFormAbstract(project.abstract);
                  setFormTeam(
                    members.map((m) => ({
                      researcherId: m.researcherId,
                      role: m.role,
                      task: m.task,
                    }))
                  );
                  setEditOpen(true);
                }}
              >
                Edit Project &amp; Team
              </Button>
            )}
          </div>
        </div>

        <p className="text-sm text-[#69736D] leading-relaxed">{project.abstract}</p>

        {editable && (
          <div className="pt-4 border-t border-[#E3E7E3] flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-[#69736D]">Lifecycle Status:</span>
            {(['Proposed', 'Ongoing', 'Completed', 'On Hold'] as ProjectStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  updateProjectStatus(project.id, st);
                  showToast({ variant: 'success', title: `Status set to ${st}` });
                }}
                className={`px-3 py-1 text-xs font-medium rounded-[6px] border transition-colors ${
                  project.status === st
                    ? 'bg-[#24352F] text-white border-[#24352F]'
                    : 'bg-[#F6F7F5] text-[#28312D] border-[#E3E7E3] hover:bg-[#ECEFEF]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Markdown / Rich Text Project Details Editor */}
      <section className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E3E7E3]">
          <div>
            <h2 className="text-base font-medium text-[#28312D]">
              Project Details (Markdown / Rich Text)
            </h2>
            <p className="text-xs text-[#69736D] mt-0.5">
              This formatted document powers the Project Details section on the public project page.
            </p>
          </div>
          {editable && (
            <div className="flex items-center gap-2 shrink-0">
              {detailsDirty && (
                <button
                  type="button"
                  onClick={() => setDetailsDraft(project.detailsMarkdown)}
                  className="px-3 py-1.5 text-xs font-medium text-[#69736D] hover:text-[#28312D]"
                >
                  Discard
                </button>
              )}
              <Button
                variant="primary"
                size="sm"
                disabled={!detailsDirty}
                onClick={handleSaveDetails}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{detailsDirty ? 'Save Details' : 'Saved'}</span>
              </Button>
            </div>
          )}
        </div>

        {editable ? (
          <MarkdownEditor value={detailsDraft} onChange={setDetailsDraft} />
        ) : (
          <div className="p-5 bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px]">
            <MarkdownContent content={project.detailsMarkdown} />
          </div>
        )}
      </section>

      {/* Published Links + Research Team */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Where Published */}
        <section className="lg:col-span-5 bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3E7E3]">
            <div>
              <h2 className="text-base font-medium text-[#28312D]">Where Project Is Published</h2>
              <p className="text-xs text-[#69736D] mt-0.5">
                Journals, proceedings, preprints, or open repositories linked to this project.
              </p>
            </div>
            {editable && (
              <Button variant="secondary" size="sm" onClick={() => setLinkModalOpen(true)}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </Button>
            )}
          </div>

          {project.publishedLinks.length === 0 ? (
            <p className="text-sm text-[#69736D]">
              No published links added yet. Add a journal, preprint, or repository URL when
              available.
            </p>
          ) : (
            <div className="divide-y divide-[#E3E7E3]">
              {project.publishedLinks.map((pub) => (
                <div key={pub.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#69736D]">
                      <span className="font-medium text-[#24352F]">{pub.type}</span>
                      {pub.year && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{pub.year}</span>
                        </>
                      )}
                      {pub.doi && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">{pub.doi}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#28312D]">{pub.title}</p>
                    <p className="text-xs text-[#69736D] italic">{pub.venue}</p>
                    <a
                      href={pub.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#24352F] hover:underline"
                    >
                      <span className="truncate max-w-[260px]">{pub.url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                  {editable && (
                    <button
                      type="button"
                      onClick={() => {
                        removePublishedLink(project.id, pub.id);
                        showToast({ variant: 'info', title: 'Published link removed' });
                      }}
                      aria-label={`Remove ${pub.title}`}
                      className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] rounded-[6px] hover:bg-[#F5EBEB] shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Research Team Management */}
        <section className="lg:col-span-7 bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E3E7E3]">
            <div>
              <h2 className="text-base font-medium text-[#28312D]">
                Project Research Team ({members.length})
              </h2>
              <p className="text-xs text-[#69736D] mt-0.5">
                Assign multiple investigators, contributors, and advisors with distinct project tasks.
              </p>
            </div>
            {(isAdmin || editable) && (
              <Button variant="secondary" size="sm" onClick={openAddMemberModal}>
                <Plus className="w-3.5 h-3.5" />
                <span>Assign Member</span>
              </Button>
            )}
          </div>

          {canReviewJoin && projectJoinRequests.length > 0 && (
            <div className="bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#24352F]">
                  Pending Join Requests ({projectJoinRequests.length})
                </h3>
              </div>
              <div className="divide-y divide-[#E3E7E3]">
                {projectJoinRequests.map((jr) => {
                  const reqUser = getResearcherById(jr.requesterId);
                  return (
                    <div
                      key={jr.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#28312D]">
                          {reqUser?.name ?? 'Member'}{' '}
                          <span className="font-normal text-[#69736D]">
                            ({reqUser?.systemGroup ?? 'Members'}) · Requested as {jr.requestedRole}
                          </span>
                        </p>
                        <p className="text-xs text-[#69736D] mt-0.5">{jr.message}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            resolveJoinRequest(jr.id, 'Declined');
                            showToast({ variant: 'info', title: 'Join request declined' });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#7A3333] bg-[#F5EBEB] border border-[#E6CECE] rounded-[6px] hover:bg-[#EEDDDD]"
                        >
                          <X className="w-3 h-3" />
                          <span>Decline</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resolveJoinRequest(jr.id, 'Approved');
                            showToast({
                              variant: 'success',
                              title: 'Member approved',
                              description: `${reqUser?.name ?? 'User'} added to ${project.code}.`,
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-[#24352F] rounded-[6px] hover:bg-[#1B2924]"
                        >
                          <Check className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="divide-y divide-[#E3E7E3]">
            {members.map((m) => (
              <div key={m.id} className="py-3.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <ResearcherPortrait researcher={m.researcher} size="sm" />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <Link
                        to={`/researchers/${m.researcher.slug}`}
                        className="text-sm font-medium text-[#28312D] hover:underline"
                      >
                        {m.researcher.name}
                      </Link>
                      <span aria-hidden="true" className="text-[#8A928D] text-xs">·</span>
                      <span className="text-xs font-medium text-[#24352F]">{m.role}</span>
                      <span aria-hidden="true" className="text-[#8A928D] text-xs">·</span>
                      <span className="text-[11px] font-mono tabular-nums text-[#8A928D]">
                        {m.joinedDate}
                      </span>
                    </div>
                    <p className="text-xs text-[#69736D]">{m.researcher.professionalTitle}</p>
                    <p className="text-xs text-[#28312D] leading-relaxed">
                      <span className="text-[#69736D]">Task:</span> {m.task}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {(isAdmin || editable) && (
                    <button
                      type="button"
                      onClick={() => openEditMemberModal(m)}
                      aria-label={`Edit role and task for ${m.researcher.name}`}
                      className="p-1.5 text-[#69736D] hover:text-[#24352F] rounded-[6px] hover:bg-[#F0F2EF] transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {(isAdmin || editable) && (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(m.id)}
                      aria-label={`Remove ${m.researcher.name}`}
                      className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] rounded-[6px] hover:bg-[#F5EBEB] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Edit Title, Summary & Team Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Project Summary & Team"
        subtitle={project.code}
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleSaveHeader} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Project Title</label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Short Abstract</label>
            <textarea
              rows={3}
              required
              value={formAbstract}
              onChange={(e) => setFormAbstract(e.target.value)}
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <ProjectTeamBuilder
            researchers={researchers}
            value={formTeam}
            onChange={setFormTeam}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Project &amp; Team
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Published Link Modal */}
      <Modal open={linkModalOpen} onClose={() => setLinkModalOpen(false)} title="Add Published Link">
        <form onSubmit={handleAddPublishedLink} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Publication / Output Title
            </label>
            <input
              type="text"
              required
              value={pubTitle}
              onChange={(e) => setPubTitle(e.target.value)}
              placeholder="e.g., Weighted Conformal Triage Calibration"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Published Venue / Platform
            </label>
            <input
              type="text"
              required
              value={pubVenue}
              onChange={(e) => setPubVenue(e.target.value)}
              placeholder="e.g., Nature Digital Medicine / arXiv / GitHub"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Published URL</label>
            <input
              type="url"
              required
              value={pubUrl}
              onChange={(e) => setPubUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">Type</label>
              <select
                value={pubType}
                onChange={(e) => setPubType(e.target.value as PublishedLink['type'])}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              >
                <option value="Journal">Journal</option>
                <option value="Conference">Conference</option>
                <option value="Preprint">Preprint</option>
                <option value="Repository">Repository</option>
                <option value="Dataset">Dataset</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">Year</label>
              <input
                type="number"
                value={pubYear}
                onChange={(e) => setPubYear(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">DOI (Optional)</label>
              <input
                type="text"
                value={pubDoi}
                onChange={(e) => setPubDoi(e.target.value)}
                placeholder="10.xxxx/..."
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setLinkModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Published Link
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign / Edit Member Modal */}
      <Modal
        open={memberModalOpen}
        onClose={() => {
          setMemberModalOpen(false);
          setEditingMembershipId(null);
        }}
        title={editingMembershipId ? 'Edit Member Role & Task' : 'Assign Project Team Member'}
      >
        <form onSubmit={handleAssignMember} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Researcher</label>
            <select
              value={memberId}
              disabled={editingMembershipId !== null}
              onChange={(e) => {
                const nextId = e.target.value;
                setMemberId(nextId);
                const existing = members.find((m) => m.researcher.id === nextId);
                if (existing) {
                  setMemberRole(existing.role);
                  setMemberTask(existing.task);
                }
              }}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm disabled:opacity-70"
            >
              {researchers.map((r) => {
                const alreadyAssigned = members.some((m) => m.researcher.id === r.id);
                return (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.professionalTitle}
                    {alreadyAssigned && !editingMembershipId ? ' (Already on team)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Project Role</label>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as ProjectRoleType)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              <option value="Principal Investigator">Principal Investigator</option>
              <option value="Research Lead">Research Lead</option>
              <option value="Contributor">Contributor</option>
              <option value="Advisor">Advisor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Assigned Project Task / Workstream
            </label>
            <textarea
              rows={3}
              required
              value={memberTask}
              onChange={(e) => setMemberTask(e.target.value)}
              placeholder="e.g., Federated non-conformity quantile calibration & benchmark validation"
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setMemberModalOpen(false);
                setEditingMembershipId(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingMembershipId ? 'Update Role & Task' : 'Save Assignment'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Remove Member Dialog */}
      <Modal
        open={confirmRemoveId !== null}
        onClose={() => setConfirmRemoveId(null)}
        title="Remove Team Member"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#69736D] mb-5">
          Remove this researcher&rsquo;s assignment from {project.code}? You can reassign them at any
          time.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmRemoveId(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (confirmRemoveId) {
                removeProjectMember(confirmRemoveId);
                showToast({ variant: 'info', title: 'Team assignment removed' });
              }
              setConfirmRemoveId(null);
            }}
          >
            Remove Member
          </Button>
        </div>
      </Modal>

      {/* Request to Join Project Modal */}
      <Modal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        title="Request to Join Project"
        subtitle={`${project.code} · ${project.title}`}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitJoin} className="space-y-4">
          <div>
            <label htmlFor="manage-join-role" className="block text-xs font-medium text-[#28312D] mb-1">
              Requested Project Role
            </label>
            <select
              id="manage-join-role"
              value={joinRole}
              onChange={(e) => setJoinRole(e.target.value as ProjectRoleType)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              <option value="Contributor">Contributor</option>
              <option value="Advisor">Advisor</option>
            </select>
          </div>
          <div>
            <label htmlFor="manage-join-msg" className="block text-xs font-medium text-[#28312D] mb-1">
              Proposed Contribution / Motivation
            </label>
            <textarea
              id="manage-join-msg"
              rows={3}
              required
              value={joinMessage}
              onChange={(e) => setJoinMessage(e.target.value)}
              placeholder="Explain how you would like to contribute to this investigation..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setJoinOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
