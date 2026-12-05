import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Eye, Lock, Pencil, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import {
  ProjectTeamMemberDraft,
  useLabData,
} from '@/src/hooks/useLabData';
import { Project, ProjectRoleType, ProjectStatus } from '@/src/types/research';
import { SearchInput } from '@/src/components/common/SearchInput';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { Pagination } from '@/src/components/common/Pagination';
import { EmptyState } from '@/src/components/common/EmptyState';
import { Modal } from '@/src/components/common/Modal';
import { Button } from '@/src/components/common/Button';
import { MarkdownEditor } from '@/src/components/common/MarkdownEditor';
import { ProjectTeamBuilder } from '@/src/components/portal/ProjectTeamBuilder';
import { useToast } from '@/src/components/common/Toast';

const PAGE_SIZE = 6;

const DEFAULT_DETAILS_TEMPLATE = `## Investigation Scope

Summarize the scientific question, experimental setting, and clinical or biological motivation.

## Methodology & Workstreams

- **Workstream 1**: Define primary data collection or modeling architecture.
- **Workstream 2**: Validation metrics and reproducibility benchmarks.
`;

export function PortalProjectsPage() {
  const {
    projects,
    researchAreas,
    researchers,
    currentUser,
    isAdmin,
    isMemberGroup,
    canCreateProject,
    canDeleteProject,
    canEditProject,
    isProjectMember,
    getResearchAreaById,
    getResearcherById,
    getProjectMembers,
    getPendingJoinRequestForUserProject,
    createProject,
    updateProject,
    deleteProject,
    setProjectTeam,
    submitJoinRequest,
  } = useLabData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [sortField, setSortField] = useState<'lastUpdated' | 'title' | 'status'>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  // Create Project Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newAreaId, setNewAreaId] = useState(researchAreas[0]?.id ?? 'area-aiml');
  const [newStatus, setNewStatus] = useState<ProjectStatus>('Proposed');
  const [newStartYear, setNewStartYear] = useState('2026');
  const [newAbstract, setNewAbstract] = useState('');
  const [newDetailsMarkdown, setNewDetailsMarkdown] = useState(DEFAULT_DETAILS_TEMPLATE);
  const [newMembers, setNewMembers] = useState<ProjectTeamMemberDraft[]>([]);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Project Modal state (includes team + tasks + markdown details)
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAreaId, setEditAreaId] = useState('');
  const [editStatus, setEditStatus] = useState<ProjectStatus>('Ongoing');
  const [editAbstract, setEditAbstract] = useState('');
  const [editDetailsMarkdown, setEditDetailsMarkdown] = useState('');
  const [editMembers, setEditMembers] = useState<ProjectTeamMemberDraft[]>([]);
  const [editError, setEditError] = useState<string | null>(null);

  // Join Request Modal state (for Members / non-member Researchers)
  const [joinTarget, setJoinTarget] = useState<Project | null>(null);
  const [joinRole, setJoinRole] = useState<ProjectRoleType>('Contributor');
  const [joinMessage, setJoinMessage] = useState('');

  // Admin Delete Project Modal state
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const openCreateModal = () => {
    if (!canCreateProject) return;
    setNewCode(`NXC-2026-${String(projects.length + 1).padStart(2, '0')}`);
    setNewTitle('');
    setNewAreaId(currentUser.divisionAreaId || researchAreas[0]?.id || 'area-aiml');
    setNewStatus('Proposed');
    setNewStartYear('2026');
    setNewAbstract('');
    setNewDetailsMarkdown(DEFAULT_DETAILS_TEMPLATE);
    setNewMembers([
      {
        researcherId: currentUser.id,
        role: isAdmin ? 'Principal Investigator' : 'Research Lead',
        task: 'Primary scientific direction & experimental coordination',
      },
    ]);
    setCreateError(null);
    setCreateOpen(true);
  };

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (areaFilter !== 'all' && p.researchAreaId !== areaFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const lead = getResearcherById(p.researchLeadId)?.name.toLowerCase() ?? '';
        const match =
          p.title.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          lead.includes(q);
        if (!match) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      const cmp = valA.localeCompare(valB);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [projects, areaFilter, statusFilter, query, sortField, sortDir, getResearcherById]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (field: 'lastUpdated' | 'title' | 'status') => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 4) {
      setCreateError('Please enter a descriptive project title (at least 4 characters).');
      return;
    }
    if (newAbstract.trim().length < 12) {
      setCreateError('Please provide a concise project abstract (at least 12 characters).');
      return;
    }
    if (newMembers.length === 0) {
      setCreateError('Assign at least one researcher to the project team.');
      return;
    }

    const created = createProject({
      code: newCode.trim() || undefined,
      title: newTitle.trim(),
      researchAreaId: newAreaId,
      status: newStatus,
      startYear: Number(newStartYear) || 2026,
      abstract: newAbstract.trim(),
      detailsMarkdown: newDetailsMarkdown,
      members: newMembers,
    });

    showToast({
      variant: 'success',
      title: 'Research project created',
      description: `${created.code} created with ${newMembers.length} team ${
        newMembers.length === 1 ? 'member' : 'members'
      }.`,
    });
    setCreateOpen(false);
    setPage(1);
  };

  const openEdit = (p: Project) => {
    const currentMembers = getProjectMembers(p.id).map((m) => ({
      researcherId: m.researcherId,
      role: m.role,
      task: m.task,
    }));
    setEditingProject(p);
    setEditTitle(p.title);
    setEditAreaId(p.researchAreaId);
    setEditStatus(p.status);
    setEditAbstract(p.abstract);
    setEditDetailsMarkdown(p.detailsMarkdown);
    setEditMembers(currentMembers);
    setEditError(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || editTitle.trim().length < 4) {
      setEditError('Project title must be at least 4 characters.');
      return;
    }
    if (editMembers.length === 0) {
      setEditError('Keep at least one researcher assigned to the project team.');
      return;
    }
    updateProject(editingProject.id, {
      title: editTitle.trim(),
      researchAreaId: editAreaId,
      status: editStatus,
      abstract: editAbstract.trim(),
      detailsMarkdown: editDetailsMarkdown,
    });
    setProjectTeam(editingProject.id, editMembers);
    showToast({
      variant: 'success',
      title: 'Project & team updated',
      description: `${editingProject.code} saved with ${editMembers.length} team ${
        editMembers.length === 1 ? 'member' : 'members'
      }.`,
    });
    setEditingProject(null);
  };

  const handleSubmitJoinRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinTarget) return;
    const res = submitJoinRequest({
      projectId: joinTarget.id,
      requestedRole: joinRole,
      message: joinMessage,
    });
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Request failed', description: res.error });
      return;
    }
    showToast({
      variant: 'success',
      title: 'Join request sent',
      description: `Your request to join ${joinTarget.code} is awaiting review.`,
    });
    setJoinTarget(null);
    setJoinMessage('');
  };

  const handleConfirmDeleteProject = () => {
    if (!deleteTarget) return;
    const res = deleteProject(deleteTarget.id);
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Delete blocked', description: res.error });
    } else {
      showToast({
        variant: 'info',
        title: 'Project deleted',
        description: `${deleteTarget.code} has been removed.`,
      });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#28312D]">Research Projects</h1>
          <p className="text-sm text-[#69736D] mt-1">
            {isMemberGroup
              ? 'Browse active lab investigations and submit a request to join a research project team.'
              : 'Create investigations, assign multi-member teams, and maintain project documentation.'}
          </p>
        </div>
        {canCreateProject && (
          <Button variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            <span>New Research Project</span>
          </Button>
        )}
      </div>

      {isMemberGroup && (
        <div className="bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px] px-4 py-3 flex items-center gap-2.5 text-xs text-[#69736D]">
          <Lock className="w-4 h-4 shrink-0 text-[#24352F]" />
          <span>
            Members group access: you can browse projects and click <strong className="font-medium text-[#28312D]">Request to Join</strong> on any project you are not yet assigned to.
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 flex flex-col md:flex-row flex-wrap items-stretch md:items-center gap-3">
        <SearchInput
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(1);
          }}
          placeholder="Search project name, code, or lead..."
          label="Search portal projects"
          className="w-full md:w-72"
        />

        <select
          aria-label="Filter by research domain"
          value={areaFilter}
          onChange={(e) => {
            setAreaFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
        >
          <option value="all">All Research Domains</option>
          {researchAreas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.shortTitle}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | ProjectStatus);
            setPage(1);
          }}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Proposed">Proposed</option>
          <option value="Completed">Completed</option>
          <option value="On Hold">On Hold</option>
        </select>
      </div>

      {/* Table */}
      {pageItems.length === 0 ? (
        <EmptyState
          title="No projects match your query"
          description="Clear search or filter controls to inspect all NexCure projects."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setAreaFilter('all');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                  <th className="py-3 px-5">
                    <button
                      type="button"
                      onClick={() => toggleSort('title')}
                      className="inline-flex items-center gap-1 hover:text-[#28312D]"
                    >
                      <span>Project</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Research Domain</th>
                  <th className="py-3 px-4 whitespace-nowrap">Lead &amp; Team</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-[#28312D]"
                    >
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('lastUpdated')}
                      className="inline-flex items-center gap-1 hover:text-[#28312D]"
                    >
                      <span>Updated</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E3] text-sm">
                {pageItems.map((project) => {
                  const area = getResearchAreaById(project.researchAreaId);
                  const lead = getResearcherById(project.researchLeadId);
                  const members = getProjectMembers(project.id);
                  const editable = canEditProject(project.id);
                  const alreadyMember = isProjectMember(project.id);
                  const pendingJoin = getPendingJoinRequestForUserProject(project.id);
                  return (
                    <tr key={project.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3.5 px-5 min-w-[220px] max-w-[320px]">
                        <p className="text-[11px] font-mono tabular-nums text-[#8A928D]">
                          {project.code}
                        </p>
                        <Link
                          to={`/portal/projects/${project.id}`}
                          className="block font-medium text-[#28312D] hover:text-[#24352F] hover:underline truncate"
                          title={project.title}
                        >
                          {project.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#69736D] max-w-[160px] truncate">
                        {area?.shortTitle}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#28312D] whitespace-nowrap">
                        <p className="font-medium">{lead?.name ?? '—'}</p>
                        <p className="text-[11px] text-[#69736D] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                          <Users className="w-3 h-3" />
                          <span>{members.length} members</span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-[#69736D] whitespace-nowrap">
                        {project.lastUpdated}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {!alreadyMember &&
                            (pendingJoin ? (
                              <span className="px-2.5 py-1 text-[11px] font-medium bg-[#F5EFE4] text-[#78541F] border border-[#E8D9BE] rounded-[6px]">
                                Request Pending
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setJoinTarget(project);
                                  setJoinRole('Contributor');
                                  setJoinMessage('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#24352F] bg-[#E9EEEA] border border-[#D4DDD6] rounded-[6px] hover:bg-[#DCE5DE]"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Request to Join</span>
                              </button>
                            ))}
                          <Link
                            to={`/portal/projects/${project.id}`}
                            aria-label={`View ${project.code}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#28312D] border border-[#E3E7E3] rounded-[6px] hover:bg-[#F0F2EF]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{editable ? 'Manage' : 'View'}</span>
                          </Link>
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEdit(project)}
                              aria-label={`Edit ${project.code}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#24352F] bg-[#E9EEEA] border border-[#D4DDD6] rounded-[6px] hover:bg-[#DCE5DE]"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          )}
                          {canDeleteProject && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(project)}
                              aria-label={`Delete ${project.code}`}
                              title="Delete Project (Admin)"
                              className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] hover:bg-[#F5EBEB] rounded-[6px] transition-colors"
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

          {totalPages > 1 && (
            <div className="px-5 pb-4">
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={filtered.length}
                pageSize={PAGE_SIZE}
              />
            </div>
          )}
        </div>
      )}

      {/* Create Research Project Modal (with Team Builder + Markdown Editor) */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Research Project"
        subtitle="Define scope, assign researchers with specific tasks, and write project documentation."
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleCreateProject} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-3">
              <label htmlFor="create-title" className="block text-xs font-medium text-[#28312D] mb-1">
                Project Title
              </label>
              <input
                id="create-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Multi-Site Uncertainty Auditing for Pediatric Respiratory Triage"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="create-code" className="block text-xs font-medium text-[#28312D] mb-1">
                Project Code
              </label>
              <input
                id="create-code"
                type="text"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="NXC-2026-11"
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm font-mono text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="create-area" className="block text-xs font-medium text-[#28312D] mb-1">
                Research Domain
              </label>
              <select
                id="create-area"
                value={newAreaId}
                onChange={(e) => setNewAreaId(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                {researchAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="create-status" className="block text-xs font-medium text-[#28312D] mb-1">
                Initial Status
              </label>
              <select
                id="create-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as ProjectStatus)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                <option value="Proposed">Proposed</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <div>
              <label htmlFor="create-year" className="block text-xs font-medium text-[#28312D] mb-1">
                Start Year
              </label>
              <input
                id="create-year"
                type="number"
                min={2020}
                max={2035}
                value={newStartYear}
                onChange={(e) => setNewStartYear(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm font-mono tabular-nums text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="create-abstract" className="block text-xs font-medium text-[#28312D] mb-1">
              Short Abstract
            </label>
            <textarea
              id="create-abstract"
              rows={2}
              required
              value={newAbstract}
              onChange={(e) => setNewAbstract(e.target.value)}
              placeholder="Concise summary of research objective, dataset/method, and target setting..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          {/* Add multiple researchers + tasks right during project creation */}
          <ProjectTeamBuilder
            researchers={researchers}
            value={newMembers}
            onChange={setNewMembers}
          />

          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1.5">
              Project Details (Markdown / Rich Text)
            </label>
            <MarkdownEditor
              value={newDetailsMarkdown}
              onChange={setNewDetailsMarkdown}
              minRows={8}
            />
          </div>

          {createError && <p className="text-xs text-[#8C3B3B]">{createError}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Project
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Project Modal (includes Team & Tasks + Markdown Details) */}
      <Modal
        open={editingProject !== null}
        onClose={() => setEditingProject(null)}
        title="Edit Research Project & Team"
        subtitle={editingProject?.code}
        maxWidthClass="max-w-4xl"
      >
        <form onSubmit={handleSaveEdit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="edit-title" className="block text-xs font-medium text-[#28312D] mb-1">
                Project Title
              </label>
              <input
                id="edit-title"
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-area" className="block text-xs font-medium text-[#28312D] mb-1">
                Research Domain
              </label>
              <select
                id="edit-area"
                value={editAreaId}
                onChange={(e) => setEditAreaId(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                {researchAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-status" className="block text-xs font-medium text-[#28312D] mb-1">
                Status
              </label>
              <select
                id="edit-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
              >
                <option value="Proposed">Proposed</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="edit-abstract" className="block text-xs font-medium text-[#28312D] mb-1">
              Abstract
            </label>
            <textarea
              id="edit-abstract"
              rows={2}
              value={editAbstract}
              onChange={(e) => setEditAbstract(e.target.value)}
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          {/* Manage Researchers & Individual Tasks right inside Project Edit */}
          <ProjectTeamBuilder
            researchers={researchers}
            value={editMembers}
            onChange={setEditMembers}
          />

          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1.5">
              Project Details (Markdown)
            </label>
            <MarkdownEditor
              value={editDetailsMarkdown}
              onChange={setEditDetailsMarkdown}
              minRows={8}
            />
          </div>

          {editError && <p className="text-xs text-[#8C3B3B]">{editError}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditingProject(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Request to Join Project Modal (Members / non-members) */}
      <Modal
        open={joinTarget !== null}
        onClose={() => setJoinTarget(null)}
        title="Request to Join Project"
        subtitle={joinTarget ? `${joinTarget.code} · ${joinTarget.title}` : undefined}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitJoinRequest} className="space-y-4">
          <div>
            <label htmlFor="join-role" className="block text-xs font-medium text-[#28312D] mb-1">
              Requested Project Role
            </label>
            <select
              id="join-role"
              value={joinRole}
              onChange={(e) => setJoinRole(e.target.value as ProjectRoleType)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
            >
              <option value="Contributor">Contributor</option>
              <option value="Advisor">Advisor</option>
            </select>
          </div>

          <div>
            <label htmlFor="join-msg" className="block text-xs font-medium text-[#28312D] mb-1">
              Proposed Contribution / Motivation
            </label>
            <textarea
              id="join-msg"
              rows={3}
              required
              value={joinMessage}
              onChange={(e) => setJoinMessage(e.target.value)}
              placeholder="Briefly describe the methods, dataset, or task you would like to contribute..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setJoinTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Admin Delete Project Confirmation Modal */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete Research Project"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#69736D] leading-relaxed mb-5">
          Permanently remove <span className="font-medium text-[#28312D]">{deleteTarget?.code} — {deleteTarget?.title}</span> and its team assignments?
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleConfirmDeleteProject}>
            Delete Project
          </Button>
        </div>
      </Modal>
    </div>
  );
}
