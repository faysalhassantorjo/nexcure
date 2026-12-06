import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ResearchArea, Researcher } from '@/src/types/research';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';

interface ResearcherCardProps {
  researcher: Researcher;
  division?: ResearchArea;
  roleTitle?: string;
  projectCount?: number;
  publicationCount?: number;
  layout?: 'grid' | 'list';
}

export function ResearcherCard({
  researcher,
  division,
  roleTitle,
  projectCount,
  publicationCount,
  layout = 'grid',
}: ResearcherCardProps) {
  const displayRole = roleTitle || researcher.professionalTitle;
  const interestsSummary = researcher.researchInterests.slice(0, 3).join(' · ');
  const showCounts =
    typeof projectCount === 'number' || typeof publicationCount === 'number';

  const metricsLabel = showCounts
    ? [
        typeof projectCount === 'number'
          ? `${projectCount} ${projectCount === 1 ? 'project' : 'projects'}`
          : null,
        typeof publicationCount === 'number'
          ? `${publicationCount} ${publicationCount === 1 ? 'paper' : 'papers'}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : `${division?.code ?? 'NXC'} · ${researcher.status}`;

  if (layout === 'list') {
    return (
      <article className="bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden hover:border-[#24352F] hover:shadow-[0_4px_14px_rgba(36,53,47,0.05)] transition-all duration-150">
        <Link
          to={`/researchers/${researcher.slug}`}
          className="group p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
        >
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <ResearcherPortrait researcher={researcher} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-[#69736D]">
                {division && <span className="text-[#24352F] font-medium">{division.code}</span>}
                {division && <span aria-hidden="true">·</span>}
                <span>{division?.shortTitle ?? 'NexCure Institute'}</span>
                {researcher.status !== 'Active' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{researcher.status}</span>
                  </>
                )}
              </div>
              <h3 className="mt-1 text-base font-semibold text-[#28312D] group-hover:text-[#24352F] leading-snug transition-colors">
                {researcher.name}
              </h3>
              <p className="text-sm text-[#28312D]/85 mt-0.5">{displayRole}</p>
              {interestsSummary && (
                <p className="text-xs text-[#69736D] mt-1.5 leading-relaxed">
                  {interestsSummary}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between md:flex-col md:items-end gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E3E7E3]">
            <span className="text-[11px] font-mono tabular-nums text-[#69736D] whitespace-nowrap">
              {metricsLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] whitespace-nowrap shrink-0">
              <span>View Profile</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="h-full">
      <Link
        to={`/researchers/${researcher.slug}`}
        className="group h-full min-h-[144px] bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden flex flex-row items-stretch hover:border-[#24352F] hover:shadow-[0_6px_18px_rgba(36,53,47,0.06)] hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
      >
        {/* Left Column: Image / Portrait taking full height */}
        <div className="w-24 sm:w-28 md:w-32 shrink-0 self-stretch relative bg-[#F6F7F5] border-r border-[#E3E7E3] overflow-hidden">
          <ResearcherPortrait
            researcher={researcher}
            size="full"
            className="w-full h-full rounded-none border-0"
          />
        </div>

        {/* Right Column: Name, position, projects/papers count, and focus */}
        <div className="flex-1 min-w-0 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
          <div className="space-y-1.5 min-w-0">
            {/* Top row: instead of (DIV-01) tag, display the number of projects and papers */}
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-[#24352F] font-semibold tabular-nums truncate">
                {metricsLabel}
              </span>
              <span
                aria-hidden="true"
                className="text-[#8A928D] group-hover:text-[#24352F] group-hover:translate-x-0.5 transition-all duration-150 shrink-0"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Name & Position (moved to the right side) */}
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#28312D] group-hover:text-[#24352F] leading-snug transition-colors line-clamp-1">
                {researcher.name}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[#4A554F] leading-snug line-clamp-2">
                {displayRole}
              </p>
            </div>
          </div>

          {/* Division & Research Focus */}
          <div className="pt-2 border-t border-[#E3E7E3]/80 space-y-0.5 min-w-0">
            {division && (
              <p className="text-[11px] font-medium text-[#24352F] truncate">
                {division.shortTitle}
              </p>
            )}
            {interestsSummary && (
              <p className="text-[11px] text-[#69736D] leading-relaxed line-clamp-1">
                {interestsSummary}
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
