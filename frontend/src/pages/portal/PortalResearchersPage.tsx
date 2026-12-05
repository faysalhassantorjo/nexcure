import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Researcher, SystemGroup } from '@/src/types/research';
import { SearchInput } from '@/src/components/common/SearchInput';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { Modal } from '@/src/components/common/Modal';
import { Button } from '@/src/components/common/Button';
import { EmptyState } from '@/src/components/common/EmptyState';
import { useToast } from '@/src/components/common/Toast';

export function PortalResearchersPage() {
  const {
    researchers,
    researchAreas,
    organizationalRoles,
    currentUser,
    canManageUserGroups,
    getResearchAreaById,
    getActiveAssignmentsForResearcher,
    assignOrganizationalRole,
    updateResearcherProfile,
    updateResearcherSystemGroup,
  } = useLabData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState<'all' | SystemGroup>('all');

  const [editTarget, setEditTarget] = useState<Researcher | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStatus, setEditStatus] = useState<Researcher['status']>('Active');
  const [editGroup, setEditGroup] = useState<SystemGroup>('Members');

  const [roleTarget, setRoleTarget] = useState<Researcher | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState(organizationalRoles[0]?.id ?? '');
  const [selectedDivisionId, setSelectedDivisionId] = useState(researchAreas[0]?.id ?? '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return researchers.filter((r) => {
      if (divisionFilter !== 'all' && r.divisionAreaId !== divisionFilter) return false;
      if (groupFilter !== 'all' && r.systemGroup !== groupFilter) return false;
      if (q) {
        const match =
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.professionalTitle.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [researchers, divisionFilter, groupFilter, query]);

  const openEdit = (r: Researcher) => {
    setEditTarget(r);
    setEditTitle(r.professionalTitle);
    setEditStatus(r.status);
    setEditGroup(r.systemGroup);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    updateResearcherProfile(editTarget.id, {
      professionalTitle: editTitle.trim(),
      status: editStatus,
    });
    if (canManageUserGroups && editGroup !== editTarget.systemGroup) {
      const res = updateResearcherSystemGroup(editTarget.id, editGroup);
      if (!res.ok) {
        showToast({ variant: 'error', title: 'Group update blocked', description: res.error });
        return;
      }
    }
    showToast({ variant: 'success', title: 'User record updated' });
    setEditTarget(null);
  };

  const handleQuickAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTarget) return;
    const res = assignOrganizationalRole({
      researcherId: roleTarget.id,
      roleId: selectedRoleId,
      divisionAreaId: selectedDivisionId,
      startDate: new Date().toISOString().slice(0, 10),
      active: true,
    });
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Assignment blocked', description: res.error });
      return;
    }
    showToast({ variant: 'success', title: 'Organizational role assigned' });
    setRoleTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#28312D]">Researchers &amp; Group Access</h1>
          <p className="text-sm text-[#69736D] mt-1">
            Directory of lab personnel, Django system groups (Admin, Researchers, Members), and domain assignments.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search name, email, or title..."
          label="Search researchers"
          className="w-full sm:w-72"
        />
        <select
          aria-label="Filter by research domain"
          value={divisionFilter}
          onChange={(e) => setDivisionFilter(e.target.value)}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
        >
          <option value="all">All Domains</option>
          {researchAreas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.shortTitle}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by system group"
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value as 'all' | SystemGroup)}
          className="h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D]"
        >
          <option value="all">All Groups</option>
          <option value="Admin">Admin</option>
          <option value="Researchers">Researchers</option>
          <option value="Members">Members</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No researchers found"
          description="Clear your search query or select all domains and groups."
          actionLabel="Reset filters"
          onAction={() => {
            setQuery('');
            setDivisionFilter('all');
            setGroupFilter('all');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-4 whitespace-nowrap">System Group</th>
                  <th className="py-3 px-4">Organizational Role</th>
                  <th className="py-3 px-4 whitespace-nowrap">Research Domain</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E3] text-sm">
                {filtered.map((r) => {
                  const div = getResearchAreaById(r.divisionAreaId);
                  const activeRoles = getActiveAssignmentsForResearcher(r.id);
                  const canEditThis = canManageUserGroups || r.id === currentUser.id;
                  const canAssignThis = canManageUserGroups && r.id !== currentUser.id;
                  return (
                    <tr key={r.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3.5 px-5 min-w-[220px] max-w-[290px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <ResearcherPortrait researcher={r} size="sm" />
                          <div className="min-w-0">
                            <Link
                              to={`/researchers/${r.slug}`}
                              className="font-medium text-[#28312D] hover:text-[#24352F] hover:underline block truncate"
                            >
                              {r.name}
                            </Link>
                            <p className="text-xs text-[#69736D] truncate">{r.professionalTitle}</p>
                            <p className="text-[11px] text-[#8A928D] truncate">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-mono font-medium ${
                            r.systemGroup === 'Admin'
                              ? 'text-[#24352F]'
                              : r.systemGroup === 'Researchers'
                              ? 'text-[#28312D]'
                              : 'text-[#69736D]'
                          }`}
                        >
                          {r.systemGroup}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#28312D] max-w-[190px]">
                        {activeRoles.length > 0 ? (
                          <div className="space-y-0.5">
                            {activeRoles.map((a) => (
                              <p key={a.id} className="truncate" title={a.role.title}>
                                {a.role.title}
                              </p>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[#8A928D]">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#69736D] whitespace-nowrap">
                        {div?.shortTitle}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/researchers/${r.slug}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E3E7E3] rounded-[6px] text-[#28312D] hover:bg-[#F0F2EF]"
                          >
                            <span>Profile</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                          {canEditThis && (
                            <button
                              type="button"
                              onClick={() => openEdit(r)}
                              className="px-2.5 py-1.5 text-xs font-medium bg-[#F6F7F5] border border-[#E3E7E3] rounded-[6px] text-[#28312D] hover:bg-[#ECEFEF]"
                            >
                              Edit
                            </button>
                          )}
                          {canAssignThis && (
                            <button
                              type="button"
                              onClick={() => {
                                setRoleTarget(r);
                                setSelectedDivisionId(r.divisionAreaId);
                              }}
                              className="px-2.5 py-1.5 text-xs font-medium bg-[#E9EEEA] border border-[#D4DDD6] rounded-[6px] text-[#24352F] hover:bg-[#DCE5DE]"
                            >
                              Assign Role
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

      {/* Edit Modal (Title, Status & Admin-only Django Group Assignment) */}
      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title={`Edit User — ${editTarget?.name ?? ''}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {canManageUserGroups && (
            <div>
              <label className="block text-xs font-medium text-[#28312D] mb-1">
                Django System Group
              </label>
              <select
                value={editGroup}
                onChange={(e) => setEditGroup(e.target.value as SystemGroup)}
                className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
              >
                <option value="Admin">Admin — Full authority (create/delete domains &amp; projects)</option>
                <option value="Researchers">Researchers — Create domains &amp; projects</option>
                <option value="Members">Members — Request to join projects only</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Professional Title
            </label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as Researcher['status'])}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              <option value="Active">Active</option>
              <option value="Visiting">Visiting</option>
              <option value="Sabbatical">Sabbatical</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Organizational Role Assignment Modal (Admin only) */}
      <Modal
        open={roleTarget !== null}
        onClose={() => setRoleTarget(null)}
        title={`Assign Role — ${roleTarget?.name ?? ''}`}
      >
        <form onSubmit={handleQuickAssign} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Organizational Position
            </label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              {organizationalRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title} ({role.category})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">Research Domain</label>
            <select
              value={selectedDivisionId}
              onChange={(e) => setSelectedDivisionId(e.target.value)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              {researchAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRoleTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Assign Position
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
