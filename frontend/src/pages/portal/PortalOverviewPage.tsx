import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  FolderKanban,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { ProjectRoleType } from '@/src/types/research';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { EmptyState } from '@/src/components/common/EmptyState';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

export function PortalOverviewPage() {
  const {
    currentUser,
    isMemberGroup,
    getProjectsForResearcher,
    joinRequests,
    canManageJoinRequests,
    getJoinRequestsForUser,
    getProjectById,
    getResearcherById,
    resolveJoinRequest,
  } = useLabData();
  const { showToast } = useToast();

  const myProjects = getProjectsForResearcher(currentUser.id);
  const [roleFilter, setRoleFilter] = useState<'All' | ProjectRoleType>('All');

  const distinctRoles = useMemo(() => {
    const order: ProjectRoleType[] = [
      'Principal Investigator',
      'Research Lead',
      'Contributor',
      'Advisor',
    ];
    const present = new Set(myProjects.map((item) => item.role));
    return order.filter((r) => present.has(r));
  }, [myProjects]);

  const filteredProjects = useMemo(() => {
    if (roleFilter === 'All') return myProjects;
    return myProjects.filter((item) => item.role === roleFilter);
  }, [myProjects, roleFilter]);

  const actionableJoinRequests = useMemo(
    () =>
      joinRequests.filter(
        (jr) => jr.status === 'Pending' && canManageJoinRequests(jr.projectId)
      ),
    [joinRequests, canManageJoinRequests]
  );

  const myJoinRequests = useMemo(
    () => getJoinRequestsForUser(currentUser.id),
    [getJoinRequestsForUser, currentUser.id]
  );

  const leadershipCount = myProjects.filter(
    (item) => item.role === 'Principal Investigator' || item.role === 'Research Lead'
  ).length;
  const ongoingCount = myProjects.filter((item) => item.project.status === 'Ongoing').length;
  const completedCount = myProjects.filter((item) => item.project.status === 'Completed').length;

  const handleResolveJoin = (requestId: string, decision: 'Approved' | 'Declined') => {
    const res = resolveJoinRequest(requestId, decision);
    if (!res.ok) {
      showToast({ variant: 'error', title: 'Action blocked', description: res.error });
      return;
    }
    showToast({
      variant: decision === 'Approved' ? 'success' : 'info',
      title: decision === 'Approved' ? 'Member added to project' : 'Join request declined',
    });
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#28312D]">Overview</h1>
          <p className="text-sm text-[#69736D] mt-0.5">
            {currentUser.name} · {currentUser.systemGroup} Group · {currentUser.professionalTitle}
          </p>
        </div>
        <Button to="/portal/projects" variant="secondary" size="sm">
          <span>{isMemberGroup ? 'Browse & Join Projects' : 'All Lab Projects'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Dashboard KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Assigned Projects</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {myProjects.length}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] text-[#24352F] flex items-center justify-center shrink-0"
          >
            <FolderKanban className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">
              {isMemberGroup ? 'Pending Join Requests' : 'Leadership Positions'}
            </p>
            <p className="text-2xl font-semibold text-[#24352F] mt-1.5 tabular-nums">
              {isMemberGroup
                ? myJoinRequests.filter((r) => r.status === 'Pending').length
                : leadershipCount}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] text-[#24352F] flex items-center justify-center shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Ongoing Studies</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {ongoingCount}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#F0F2EF] text-[#69736D] flex items-center justify-center shrink-0"
          >
            <Briefcase className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#69736D]">Completed</p>
            <p className="text-2xl font-semibold text-[#28312D] mt-1.5 tabular-nums">
              {completedCount}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-[8px] bg-[#F0F2EF] text-[#69736D] flex items-center justify-center shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Assigned Projects Dashboard Table */}
      <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 className="text-base font-semibold text-[#28312D]">Your Assigned Projects</h2>
            <span className="text-xs font-mono text-[#69736D] tabular-nums">
              ({filteredProjects.length})
            </span>
          </div>

          {distinctRoles.length > 1 && (
            <div
              role="group"
              aria-label="Filter by assigned position"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F0F2EF] rounded-[8px] self-start lg:self-auto"
            >
              {(['All', ...distinctRoles] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1 text-xs font-medium rounded-[6px] whitespace-nowrap shrink-0 transition-colors ${
                    roleFilter === r
                      ? 'bg-white text-[#24352F] shadow-xs'
                      : 'text-[#69736D] hover:text-[#28312D]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {myProjects.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No assigned projects"
              description={
                isMemberGroup
                  ? 'Request to join any active lab project from Research Projects.'
                  : 'Projects where you hold a research role will appear here.'
              }
              actionLabel={isMemberGroup ? 'Browse Projects' : undefined}
              onAction={isMemberGroup ? () => window.location.assign('/portal/projects') : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E3E7E3] bg-[#F6F7F5]/80 text-xs font-medium text-[#69736D]">
                  <th className="py-3 px-5 whitespace-nowrap">Code</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 whitespace-nowrap">Position</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-5 text-right whitespace-nowrap">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E3] text-sm">
                {filteredProjects.map(({ project, role }) => (
                  <tr key={project.id} className="group hover:bg-[#FAFBF9] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs text-[#69736D] tabular-nums whitespace-nowrap">
                      {project.code}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#28312D]">
                      <Link
                        to={`/portal/projects/${project.id}`}
                        className="hover:text-[#24352F] hover:underline"
                      >
                        {project.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-[#24352F]">
                      {role}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <Link
                        to={`/portal/projects/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#24352F] hover:underline"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pending Join Requests Review Queue (Admin & Project-Leading Researchers) */}
      {actionableJoinRequests.length > 0 && (
        <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E3E7E3] flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 className="text-base font-semibold text-[#28312D]">Pending Join Requests</h2>
              <span className="text-xs font-mono text-[#69736D] tabular-nums">
                ({actionableJoinRequests.length})
              </span>
            </div>
            <span className="text-xs text-[#69736D]">Approve or decline member requests</span>
          </div>

          <div className="divide-y divide-[#E3E7E3]">
            {actionableJoinRequests.map((jr) => {
              const proj = getProjectById(jr.projectId);
              const requester = getResearcherById(jr.requesterId);
              return (
                <div
                  key={jr.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBF9]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736D]">
                      <span className="font-medium text-[#28312D]">{requester?.name ?? 'User'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{requester?.systemGroup ?? 'Members'} Group</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{proj?.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>Requested as {jr.requestedRole}</span>
                    </div>
                    <p className="text-sm font-medium text-[#28312D] truncate">
                      {proj?.title}
                    </p>
                    <p className="text-xs text-[#69736D] leading-relaxed">{jr.message}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleResolveJoin(jr.id, 'Declined')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#7A3333] bg-[#F5EBEB] border border-[#E6CECE] rounded-[6px] hover:bg-[#EEDDDD] whitespace-nowrap shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveJoin(jr.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#24352F] border border-[#24352F] rounded-[6px] hover:bg-[#1B2924] whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* User's Submitted Join Requests (Members & Requesters) */}
      {myJoinRequests.length > 0 && (
        <section className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E3E7E3] flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#28312D]">My Project Join Requests</h2>
            <span className="text-xs font-mono text-[#69736D] tabular-nums">
              {myJoinRequests.length} {myJoinRequests.length === 1 ? 'request' : 'requests'}
            </span>
          </div>
          <div className="divide-y divide-[#E3E7E3]">
            {myJoinRequests.map((jr) => {
              const proj = getProjectById(jr.projectId);
              return (
                <div
                  key={jr.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#69736D]">
                      <span className="font-mono tabular-nums">{proj?.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{jr.requestedRole}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{jr.submittedDate}</span>
                    </div>
                    <Link
                      to={`/portal/projects/${jr.projectId}`}
                      className="text-sm font-medium text-[#28312D] hover:underline block truncate mt-0.5"
                    >
                      {proj?.title}
                    </Link>
                  </div>
                  <StatusBadge
                    status={
                      jr.status === 'Approved'
                        ? 'Approved'
                        : jr.status === 'Declined'
                        ? 'On Hold'
                        : 'Pending'
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
