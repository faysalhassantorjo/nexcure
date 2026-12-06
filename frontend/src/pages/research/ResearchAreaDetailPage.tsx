import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLabData } from '@/src/hooks/useLabData';
import { ProjectStatus } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { ProjectCard } from '@/src/components/cards/ProjectCard';
import { ResearcherCard } from '@/src/components/cards/ResearcherCard';
import { PublicationItem } from '@/src/components/cards/PublicationItem';
import { EmptyState } from '@/src/components/common/EmptyState';
import { Button } from '@/src/components/common/Button';

const STATUS_FILTERS: Array<'All' | ProjectStatus> = ['All', 'Ongoing', 'Proposed', 'Completed', 'On Hold'];

export function ResearchAreaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    getResearchAreaBySlug,
    getProjectsByArea,
    getResearchersByArea,
    getPublicationsByArea,
    getResearcherById,
    getActiveAssignmentsForResearcher,
    getProjectsForResearcher,
    getPublicationsByResearcher,
  } = useLabData();

  const area = slug ? getResearchAreaBySlug(slug) : undefined;
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');

  const areaProjects = useMemo(() => {
    if (!area) return [];
    const list = getProjectsByArea(area.id);
    if (statusFilter === 'All') return list;
    return list.filter((p) => p.status === statusFilter);
  }, [area, getProjectsByArea, statusFilter]);

  if (!area) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
        <EmptyState
          title="Research domain not found"
          description="The requested research domain record could not be located in the directory."
          actionLabel="Return to research domains"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const areaResearchers = getResearchersByArea(area.id);
  const areaPublications = getPublicationsByArea(area.id);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Research Domain', to: '/research' },
          { label: area.shortTitle },
        ]}
      />

      {/* Compact Division Header */}
      <section className="mt-5 pb-7 border-b border-[#E3E7E3] space-y-2.5">
        <h1 className="text-[28px] md:text-[36px] font-medium tracking-[-0.02em] leading-[1.15] text-[#28312D] text-balance">
          {area.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#69736D] leading-relaxed max-w-3xl">
          {area.summary}
        </p>
        {area.focusAreas.length > 0 && (
          <p className="text-xs text-[#69736D] pt-0.5">
            <span className="font-medium text-[#24352F]">Focus areas:</span>{' '}
            {area.focusAreas.map((focus) => focus.title).join(' · ')}
          </p>
        )}
      </section>

      {/* Primary Focus: Domain Projects */}
      <section className="py-10 border-b border-[#E3E7E3]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-2xl font-medium text-[#28312D]">Domain Projects</h2>
            <span className="text-sm text-[#69736D] tabular-nums">({areaProjects.length})</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F0F2EF] border border-[#E3E7E3] rounded-[8px]">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[6px] whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? 'bg-white text-[#24352F] shadow-xs'
                    : 'text-[#69736D] hover:text-[#28312D]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {areaProjects.length === 0 ? (
          <EmptyState
            title="No projects match this status"
            description={`There are currently no ${statusFilter.toLowerCase()} projects in ${area.shortTitle}.`}
            actionLabel="Show all projects in domain"
            onAction={() => setStatusFilter('All')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {areaProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                area={area}
                lead={getResearcherById(project.researchLeadId)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Associated Researchers */}
      <section className="py-12 border-b border-[#E3E7E3]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-medium text-[#28312D]">Associated Researchers</h2>
          <Button to="/researchers" variant="ghost" size="sm">
            Full directory
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {areaResearchers.map((researcher) => {
            const primaryRole = getActiveAssignmentsForResearcher(researcher.id)
              .slice()
              .sort((a, b) => a.role.rankOrder - b.role.rankOrder)[0]?.role.title;
            return (
              <ResearcherCard
                key={researcher.id}
                researcher={researcher}
                division={area}
                roleTitle={primaryRole}
                projectCount={getProjectsForResearcher(researcher.id).length}
                publicationCount={getPublicationsByResearcher(researcher.id).length}
              />
            );
          })}
        </div>
      </section>

      {/* Related Publications */}
      <section className="pt-12">
        <h2 className="text-2xl font-medium text-[#28312D] mb-6">Related Publications</h2>
        {areaPublications.length === 0 ? (
          <EmptyState
            title="No publications recorded yet"
            description="Sample outputs for this research domain will appear here as manuscripts are archived."
          />
        ) : (
          <div className="space-y-4">
            {areaPublications.map((pub) => (
              <PublicationItem
                key={pub.id}
                publication={pub}
                authors={pub.authorIds
                  .map((id) => getResearcherById(id))
                  .filter((r): r is NonNullable<typeof r> => Boolean(r))}
                area={area}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
