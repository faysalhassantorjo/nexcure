import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ResearchArea, Researcher } from '@/src/types/research';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';

interface ResearcherCardProps {
  researcher: Researcher;
  division?: ResearchArea;
  layout?: 'grid' | 'list';
}

export function ResearcherCard({
  researcher,
  division,
  layout = 'grid',
}: ResearcherCardProps) {
  if (layout === 'list') {
    return (
      <article className="bg-white border border-[#E3E7E3] rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#C5CFC7] transition-colors">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <ResearcherPortrait researcher={researcher} size="md" />
          <div className="min-w-0">
            <h3 className="text-base font-medium text-[#28312D]">
              <Link to={`/researchers/${researcher.slug}`} className="hover:text-[#24352F]">
                {researcher.name}
              </Link>
            </h3>
            <p className="text-sm text-[#69736D] truncate">{researcher.professionalTitle}</p>
            <p className="text-xs text-[#8A928D] mt-1 truncate">
              {division?.shortTitle} · {researcher.researchInterests.slice(0, 3).join(' · ')}
            </p>
          </div>
        </div>
        <Link
          to={`/researchers/${researcher.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] whitespace-nowrap shrink-0 group"
        >
          <span>Profile</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      </article>
    );
  }

  return (
    <article className="h-full">
      <Link
        to={`/researchers/${researcher.slug}`}
        className="group h-full bg-white border border-[#E3E7E3] rounded-[12px] p-5 flex flex-col justify-between gap-4 hover:border-[#24352F] hover:shadow-[0_6px_18px_rgba(36,53,47,0.06)] hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
      >
        <div className="flex items-start justify-between gap-3">
          <ResearcherPortrait researcher={researcher} size="md" />
          <span
            aria-hidden="true"
            className="w-7 h-7 rounded-full bg-[#F6F7F5] text-[#69736D] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
          >
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[#28312D] group-hover:text-[#24352F] leading-snug transition-colors">
            {researcher.name}
          </h3>
          <p className="mt-1 text-xs text-[#69736D] leading-relaxed line-clamp-2">
            {researcher.professionalTitle}
          </p>
        </div>
      </Link>
    </article>
  );
}
