import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Lock,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
  Pencil,
} from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { OrganizationalCategory, OrganizationalRole } from '@/src/types/research';
import { SearchInput } from '@/src/components/common/SearchInput';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { Button } from '@/src/components/common/Button';
import { Modal } from '@/src/components/common/Modal';
import { EmptyState } from '@/src/components/common/EmptyState';
import { useToast } from '@/src/components/common/Toast';

const CATEGORIES: OrganizationalCategory[] = [
  'Executive Leadership',
  'Scientific Advisors',
  'Advisory Board',
  'Research Division Heads',
  'Scientific Research Team',
];

export function PortalOrganizationalRolesPage() {
  const {
    researchers,
    researchAreas,
    organizationalRoles,
    roleAssignments,
    canAssignOrganizationalRoles,
    getResearcherById,
    getResearchAreaById,
    createOrganizationalRole,
    updateOrganizationalRole,
    deleteOrganizationalRole,
    assignOrganizationalRole,
    toggleRoleAssignmentActive,
    removeRoleAssignment,
  } = useLabData();
  const { showToast } = useToast();

  // Filters
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | OrganizationalCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'ended'>('all');

  // Assign Role to User Modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState(researchers[0]?.id ?? '');
  const [assignRoleId, setAssignRoleId] = useState(organizationalRoles[0]?.id ?? '');
  const [assignDomainId, setAssignDomainId] = useState<string>('none');
  const [assignStartDate, setAssignStartDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );

  // Create / Edit Organizational Role Definition Modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<OrganizationalRole | null>(null);
  const [roleTitle, setRoleTitle] = useState('');
  const [roleCategory, setRoleCategory] = useState<OrganizationalCategory>('Scientific Research Team');
  const [roleRank, setRoleRank] = useState(1);
  const [roleDesc, setRoleDesc] = useState('');

  // Delete Role Confirmation Modal
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<OrganizationalRole | null>(null);

  const enrichedAssignments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roleAssignments
      .map((ra) => {
        const user = getResearcherById(ra.researcherId);
        const role = organizationalRoles.find((r) => r.id === ra.roleId);
        const domain = ra.divisionAreaId ? getResearchAreaById(ra.divisionAreaId) : undefined;
        return user && role ? { assignment: ra, user, role, domain } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .filter(({ assignment, user, role, domain }) => {
        if (categoryFilter !== 'all' && role.category !== categoryFilter) return false;
        if (statusFilter === 'active' && !assignment.active) return false;
        if (statusFilter === 'ended' && assignment.active) return false;
        if (q) {
          const hay = [
            user.name,
            user.email,
            user.systemGroup,
            role.title,
            role.category,
            domain?.title ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [
    roleAssignments,
    organizationalRoles,
    query,
    categoryFilter,
    statusFilter,
    getResearcherById,
    getResearchAreaById,
  ]);

  const activeAppointmentsCount = useMemo(
    () => roleAssignments.filter((ra) => ra.active).length,
    [roleAssignments]
  );

  const assignedUsersCount = useMemo(
    () => new Set(roleAssignments.filter((ra) => ra.active).map((ra) => ra.researcherId)).size,
    [roleAssignments]
  );

  const sortedCatalog = useMemo(
    () =>
      [...organizationalRoles].sort(
        (a, b) =>
          CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) ||
          a.rankOrder - b.rankOrder ||
          a.title.localeCompare(b.title)
      ),
    [organizationalRoles]
  );

  const openAssignModal = () => {
    if (!canAssignOrganizationalRoles) return;
    setAssignUserId(researchers[0]?.id ?? '');
    setAssignRoleId(organizationalRoles[0]?.id ?? '');
    setAssignDomainId('none');
    setAssignStartDate(new Date().toISOString().slice(0, 10));
    setAssignOpen(true);
  };

  const openCreateRoleModal = () => {
    if (!canAssignOrganizationalRoles) return;
    setEditingRole(null);
    setRoleTitle('');
    setRoleCategory('Scientific Research Team');
    setRoleRank(organizationalRoles.length + 1);
    setRoleDesc('');
    setRoleModalOpen(true);
  };

  const openEditRoleModal = (role: OrganizationalRole) => {
    if (!canAssignOrganizationalRoles) return;
    setEditingRole(role);
    setRoleTitle(role.title);
    setRoleCategory(role.category);
    setRoleRank(role.rankOrder);
    setRoleDesc(role.description);
    setRoleModalOpen(true);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = assignOrganizationalRole({
      researcherId: assignUserId,
      roleId: assignRoleId,
      divisionAreaId: assignDomainId === 'none' ? undefined : assignDomainId,
      startDate: assignStartDate || new Date().toISOString().slice(0, 10),
      active: true,
    });
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Unable to assign role', description: res.error });
      return;
    }
    showToast({ variant: 'success', title: 'Organizational role assigned' });
    setAssignOpen(false);
  };

  const handleSaveRoleDefinition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;
    if (editingRole) {
      const res = updateOrganizationalRole(editingRole.id, {
        title: roleTitle.trim(),
        category: roleCategory,
        rankOrder: Number(roleRank) || 1,
        description: roleDesc.trim(),
      });
      if (!res.ok) {
        showToast({ variant: 'error', title: 'Update blocked', description: res.error });
        return;
      }
      showToast({ variant: 'success', title: 'Organizational role updated' });
    } else {
      const res = createOrganizationalRole({
        title: roleTitle.trim(),
        category: roleCategory,
        rankOrder: Number(roleRank) || 1,
        description: roleDesc.trim(),
      });
      if (!res.ok) {
        showToast({ variant: 'error', title: 'Creation blocked', description: res.error });
        return;
      }
      setAssignRoleId(res.role.id);
      showToast({ variant: 'success', title: 'Organizational role created' });
    }
    setRoleModalOpen(false);
  };

  const handleConfirmDeleteRole = () => {
    if (!deleteRoleTarget) return;
    const res = deleteOrganizationalRole(deleteRoleTarget.id);
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Cannot delete role', description: res.error });
    } else {
      showToast({ variant: 'info', title: 'Organizational role deleted' });
    }
    setDeleteRoleTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#28312D]">
            Organizational Roles
          </h1>
          <p className="text-sm text-[#69736D] mt-0.5">
            {canAssignOrganizationalRoles
              ? 'Define laboratory positions and assign organizational appointments to users.'
              : 'View organizational appointments across NexCure Research Lab.'}
          </p>
        </div>

        {canAssignOrganizationalRoles && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button type="button" variant="secondary" size="sm" onClick={openCreateRoleModal}>
              <Plus className="w-4 h-4" />
              <span>New Role</span>
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={openAssignModal}>
              <UserPlus className="w-4 h-4" />
              <span>Assign Role to User</span>
            </Button>
          </div>
        )}
      </div>

      {!canAssignOrganizationalRoles && (
        <div className="bg-[#FAFBF9] border border-[#E3E7E3] rounded-[10px] px-4 py-3 flex items-center gap-2.5 text-xs text-[#69736D]">
          <Lock className="w-4 h-4 shrink-0 text-[#24352F]" />
          <span>
            Read-only view: only users with the <span className="font-medium text-[#28312D]">Admin</span> system role can create organizational roles or assign positions to users.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Role Definitions</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {organizationalRoles.length}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] text-[#24352F] flex items-center justify-center shrink-0"
          >
            <Briefcase className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Active Appointments</p>
            <p className="text-2xl font-semibold text-[#24352F] mt-1.5 tabular-nums">
              {activeAppointmentsCount}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] text-[#24352F] flex items-center justify-center shrink-0"
          >
            <UserCheck className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Assigned Users</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {assignedUsersCount}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#F0F2EF] text-[#69736D] flex items-center justify-center shrink-0"
          >
            <Building2 className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Role Categories</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {new Set(organizationalRoles.map((r) => r.category)).size}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#F0F2EF] text-[#69736D] flex items-center justify-center shrink-0"
          >
            <Briefcase className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search user, role title, or domain..."
          label="Search organizational assignments"
          className="w-full sm:w-72"
        />
        <select
          aria-label="Filter by role category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | OrganizationalCategory)}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by assignment status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'ended')}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="ended">Ended Only</option>
        </select>
      </div>

      {/* User Role Assignments Table */}
      <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3E7E3] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base font-semibold text-[#28312D]">User Role Assignments</h2>
            <span className="text-xs font-mono tabular-nums text-[#69736D]">
              ({enrichedAssignments.length})
            </span>
          </div>
          <Link to="/organization" className="text-xs font-medium text-[#24352F] hover:underline">
            View Public Structure
          </Link>
        </div>

        {enrichedAssignments.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No matching role assignments"
              description="Adjust your filters or assign an organizational role to a lab user."
              actionLabel={canAssignOrganizationalRoles ? 'Assign Role to User' : 'Reset filters'}
              onAction={() => {
                if (canAssignOrganizationalRoles) {
                  openAssignModal();
                } else {
                  setQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }
              }}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-4">Organizational Role</th>
                  <th className="py-3 px-4 whitespace-nowrap">Domain Scope</th>
                  <th className="py-3 px-4 whitespace-nowrap">Start Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  {canAssignOrganizationalRoles && (
                    <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E3] text-sm">
                {enrichedAssignments.map(({ assignment, user, role, domain }) => (
                  <tr key={assignment.id} className="hover:bg-[#FAFBF9] transition-colors">
                    <td className="py-3.5 px-5 min-w-[210px]">
                      <div className="flex items-center gap-3 min-w-0">
                        <ResearcherPortrait researcher={user} size="sm" />
                        <div className="min-w-0">
                          <Link
                            to={`/researchers/${user.slug}`}
                            className="font-medium text-[#28312D] hover:text-[#24352F] hover:underline block truncate"
                          >
                            {user.name}
                          </Link>
                          <p className="text-[11px] text-[#69736D] truncate">
                            {user.systemGroup} · {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 min-w-[190px]">
                      <p className="font-medium text-[#28312D]">{role.title}</p>
                      <p className="text-xs text-[#69736D]">{role.category}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#69736D] whitespace-nowrap">
                      {domain ? domain.shortTitle : 'Institute-wide'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#69736D] tabular-nums whitespace-nowrap">
                      {assignment.startDate}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={assignment.active ? 'Active' : 'On Hold'} />
                    </td>
                    {canAssignOrganizationalRoles && (
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              toggleRoleAssignmentActive(assignment.id);
                              showToast({
                                variant: 'info',
                                title: assignment.active
                                  ? 'Appointment ended'
                                  : 'Appointment reactivated',
                              });
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-[#28312D] hover:bg-[#ECEFEF] whitespace-nowrap shrink-0"
                          >
                            {assignment.active ? 'End Term' : 'Reactivate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              removeRoleAssignment(assignment.id);
                              showToast({ variant: 'info', title: 'Assignment removed' });
                            }}
                            aria-label={`Remove ${role.title} from ${user.name}`}
                            className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] hover:bg-[#F5EBEB] rounded-[6px] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Organizational Role Catalog */}
      <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3E7E3] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#28312D]">Organizational Role Catalog</h2>
            <p className="text-xs text-[#69736D] mt-0.5">
              Defined formal roles and governance ranks available for assignment.
            </p>
          </div>
          {canAssignOrganizationalRoles && (
            <Button type="button" variant="secondary" size="sm" onClick={openCreateRoleModal}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add Definition</span>
            </Button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                <th className="py-3 px-5">Role Title</th>
                <th className="py-3 px-4 whitespace-nowrap">Category</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Rank</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Active Holders</th>
                <th className="py-3 px-4">Description</th>
                {canAssignOrganizationalRoles && (
                  <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E3] text-sm">
              {sortedCatalog.map((role) => {
                const holderCount = roleAssignments.filter(
                  (ra) => ra.roleId === role.id && ra.active
                ).length;
                return (
                  <tr key={role.id} className="hover:bg-[#FAFBF9] transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#28312D] whitespace-nowrap">
                      {role.title}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#69736D] whitespace-nowrap">
                      {role.category}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-[#69736D] tabular-nums">
                      {role.rankOrder}
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-[#24352F] font-medium tabular-nums">
                      {holderCount}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#69736D] max-w-[340px]">
                      {role.description || '—'}
                    </td>
                    {canAssignOrganizationalRoles && (
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditRoleModal(role)}
                            aria-label={`Edit ${role.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-[#28312D] hover:bg-[#ECEFEF]"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteRoleTarget(role)}
                            aria-label={`Delete ${role.title}`}
                            className="p-1.5 text-[#8A928D] hover:text-[#8C3B3B] hover:bg-[#F5EBEB] rounded-[6px] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign Role to User Modal */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Organizational Role"
        subtitle="Appoint a laboratory user to an organizational position."
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">User</label>
            <select
              value={assignUserId}
              onChange={(e) => setAssignUserId(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              {researchers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.systemGroup})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Organizational Role
            </label>
            <select
              value={assignRoleId}
              onChange={(e) => setAssignRoleId(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              {sortedCatalog.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title} — {role.category}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">
                Research Domain Scope
              </label>
              <select
                value={assignDomainId}
                onChange={(e) => setAssignDomainId(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              >
                <option value="none">Institute-wide (All Domains)</option>
                {researchAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortTitle}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">Start Date</label>
              <input
                type="date"
                required
                value={assignStartDate}
                onChange={(e) => setAssignStartDate(e.target.value)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Assign Role
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create / Edit Organizational Role Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={editingRole ? 'Edit Organizational Role' : 'New Organizational Role'}
        subtitle="Define a formal organizational position and governance category."
      >
        <form onSubmit={handleSaveRoleDefinition} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Role Title</label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g., Head of Clinical AI Ethics"
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#28312D] mb-1">Category</label>
              <select
                value={roleCategory}
                onChange={(e) => setRoleCategory(e.target.value as OrganizationalCategory)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">Rank Order</label>
              <input
                type="number"
                min={1}
                required
                value={roleRank}
                onChange={(e) => setRoleRank(Number(e.target.value))}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Description</label>
            <textarea
              rows={3}
              value={roleDesc}
              onChange={(e) => setRoleDesc(e.target.value)}
              placeholder="Responsibilities and governance mandate for this role..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Role Confirmation Modal */}
      <Modal
        open={deleteRoleTarget !== null}
        onClose={() => setDeleteRoleTarget(null)}
        title="Delete Organizational Role"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-[#69736D] leading-relaxed mb-5">
          Remove <span className="font-medium text-[#28312D]">{deleteRoleTarget?.title}</span> from
          the organizational role catalog? Active assignments must be ended before deletion.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setDeleteRoleTarget(null)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleConfirmDeleteRole}>
            Delete Role
          </Button>
        </div>
      </Modal>
    </div>
  );
}
