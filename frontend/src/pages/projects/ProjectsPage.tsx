import React, { useMemo, useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { ProjectStatus } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { ProjectCard } from '@/src/components/cards/ProjectCard';
import { EmptyState } from '@/src/components/common/EmptyState';

type SortOption = 'newest' | 'oldest' | 'title';

export function ProjectsPage() {
  const { projects, researchAreas, getResearchAreaById, getResearcherById } = useLabData();
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = projects.filter((p) => {
      if (areaFilter !== 'all' && p.researchAreaId !== areaFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q) {
        const area = getResearchAreaById(p.researchAreaId);
        const lead = getResearcherById(p.researchLeadId);
        const matches =
          p.title.toLowerCase().includes(q) ||
          p.abstract.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          (area?.title.toLowerCase().includes(q) ?? false) ||
          (lead?.name.toLowerCase().includes(q) ?? false);
        if (!matches) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (sortBy === 'newest') return b.startYear - a.startYear || b.lastUpdated.localeCompare(a.lastUpdated);
      if (sortBy === 'oldest') return a.startYear - b.startYear;
      return a.title.localeCompare(b.title);
    });
  }, [projects, areaFilter, statusFilter, query, sortBy, getResearchAreaById, getResearcherById]);

  const resetFilters = () => {
    setQuery('');
    setAreaFilter('all');
    setStatusFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Projects' }]} />

      <div className="mt-6 pb-8 border-b border-[#E3E7E3]">
        <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
          Research Projects
        </h1>
        <p className="mt-3 text-base text-[#69736D] max-w-2xl leading-relaxed">
          Explore active, proposed, and completed scientific programs across NexCure Research Lab
          research domains, including methodology dossiers, milestone progress, and linked datasets.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3E7E3]">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by title, code, or lead..."
            label="Search projects"
            className="w-full sm:w-64"
          />

          <select
            aria-label="Filter by research domain"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Research Domains</option>
            {researchAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.shortTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by project status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Proposed">Proposed</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>

          <select
            aria-label="Sort projects"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="newest">Sort: Most Recent</option>
            <option value="oldest">Sort: Earliest Start</option>
            <option value="title">Sort: Alphabetical</option>
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs text-[#69736D] tabular-nums whitespace-nowrap">
            {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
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

      {/* Results */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No research projects match your filters"
            description="Adjust your research domain, status, or search keywords to view active and archived projects."
            actionLabel="Reset all filters"
            onAction={resetFilters}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                area={getResearchAreaById(project.researchAreaId)}
                lead={getResearcherById(project.researchLeadId)}
                layout="grid"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                area={getResearchAreaById(project.researchAreaId)}
                lead={getResearcherById(project.researchLeadId)}
                layout="list"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
