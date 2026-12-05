import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, ArrowRight } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { ResearcherCard } from '@/src/components/cards/ResearcherCard';
import { EmptyState } from '@/src/components/common/EmptyState';

export function ResearchersPage() {
  const {
    researchers,
    researchAreas,
    organizationalRoles,
    roleAssignments,
    getResearchAreaById,
  } = useLabData();

  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Only list roles that currently have at least one active assigned researcher
  const activeRoleOptions = useMemo(() => {
    const activeRoleIds = new Set(roleAssignments.filter((ra) => ra.active).map((ra) => ra.roleId));
    return organizationalRoles.filter((r) => activeRoleIds.has(r.id));
  }, [organizationalRoles, roleAssignments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return researchers.filter((r) => {
      if (areaFilter !== 'all' && r.divisionAreaId !== areaFilter) return false;
      if (roleFilter !== 'all') {
        const hasRole = roleAssignments.some(
          (ra) => ra.researcherId === r.id && ra.roleId === roleFilter && ra.active
        );
        if (!hasRole) return false;
      }
      if (q) {
        const matches =
          r.name.toLowerCase().includes(q) ||
          r.professionalTitle.toLowerCase().includes(q) ||
          r.researchInterests.some((i) => i.toLowerCase().includes(q)) ||
          r.expertise.some((e) => e.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [researchers, areaFilter, roleFilter, query, roleAssignments]);

  const reset = () => {
    setQuery('');
    setAreaFilter('all');
    setRoleFilter('all');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Researchers' }]} />

      <div className="mt-6 pb-8 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
            Researchers &amp; Scientific Team
          </h1>
          <p className="mt-3 text-base text-[#69736D] leading-relaxed">
            Our interdisciplinary directory of principal scientists, division heads, fellows, and
            international advisors.
          </p>
        </div>
        <Link
          to="/organization"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] hover:underline whitespace-nowrap shrink-0"
        >
          <span>View organizational structure</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Filters */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3E7E3]">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by name or interest..."
            label="Search researchers"
            className="w-full sm:w-64"
          />

          <select
            aria-label="Filter by research domain"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Research Domains</option>
            {researchAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.shortTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by organizational role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Positions</option>
            {activeRoleOptions.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs text-[#69736D] tabular-nums whitespace-nowrap">
            {filtered.length} {filtered.length === 1 ? 'researcher' : 'researchers'}
          </span>
          <div className="inline-flex items-center p-1 bg-[#F0F2EF] border border-[#E3E7E3] rounded-[8px]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-[6px] transition-colors ${
                viewMode === 'grid' ? 'bg-white text-[#24352F] shadow-xs' : 'text-[#69736D]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-[6px] transition-colors ${
                viewMode === 'list' ? 'bg-white text-[#24352F] shadow-xs' : 'text-[#69736D]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No researchers match your criteria"
            description="Adjust your division, position filter, or search term to view laboratory members."
            actionLabel="Reset filters"
            onAction={reset}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((r) => (
              <ResearcherCard
                key={r.id}
                researcher={r}
                division={getResearchAreaById(r.divisionAreaId)}
                layout="grid"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <ResearcherCard
                key={r.id}
                researcher={r}
                division={getResearchAreaById(r.divisionAreaId)}
                layout="list"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
