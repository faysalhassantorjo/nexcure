import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Project, ResearchArea, Researcher } from '@/src/types/research';
import { SmartImage } from '@/src/components/common/SmartImage';
import { StatusBadge } from '@/src/components/common/StatusBadge';

interface ProjectCardProps {
  project: Project;
  area?: ResearchArea;
  lead?: Researcher;
  layout?: 'grid' | 'list';
}

export function ProjectCard({
  project,
  area,
  lead,
  layout = 'grid',
}: ProjectCardProps) {
  if (layout === 'list') {
    return (
      <article className="bg-white border border-[#E3E7E3] rounded-[12px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-[#C5CFC7] transition-colors">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#69736D]">
            <StatusBadge status={project.status} />
            <span className="font-mono tabular-nums">{project.code}</span>
            <span aria-hidden="true">·</span>
            <span>{area?.shortTitle ?? 'Multidisciplinary'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Started {project.startYear}</span>
          </div>
          <h3 className="text-lg font-medium text-[#28312D] leading-snug">
            <Link to={`/projects/${project.slug}`} className="hover:text-[#24352F] transition-colors">
              {project.title}
            </Link>
          </h3>
          <p className="text-sm text-[#69736D] leading-relaxed line-clamp-2">{project.abstract}</p>
        </div>
        <div className="flex md:flex-col items-start md:items-end justify-between gap-3 shrink-0">
          {lead && (
            <span className="text-xs text-[#69736D]">
              Lead: <span className="text-[#28312D] font-medium">{lead.name}</span>
            </span>
          )}
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] group"
          >
            <span>View research</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="h-full">
      <Link
        to={`/projects/${project.slug}`}
        className="group h-full bg-white border border-[#DCE1DC] rounded-[12px] overflow-hidden flex flex-col hover:border-[#24352F] hover:shadow-[0_10px_28px_rgba(36,53,47,0.09)] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
      >
        <div className="overflow-hidden bg-[#E9EEEA]">
          <SmartImage
            src={project.coverImage}
            alt={project.title}
            aspectClassName="aspect-[16/9]"
            className="group-hover:[&_img]:scale-[1.04]"
            fallbackLabel={project.code}
          />
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#69736D] truncate">
              <span className="truncate">{area?.shortTitle ?? 'Research'}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  project.status === 'Ongoing'
                    ? 'font-medium text-[#24352F] shrink-0'
                    : 'shrink-0'
                }
              >
                {project.status}
              </span>
            </div>

            <h3 className="mt-2 text-[17px] font-semibold text-[#28312D] group-hover:text-[#24352F] leading-snug tracking-[-0.01em] line-clamp-2 transition-colors">
              {project.title}
            </h3>

            <p className="mt-2 text-xs text-[#69736D] leading-relaxed line-clamp-2">
              {project.abstract}
            </p>
          </div>

          <div className="pt-3 border-t border-[#E3E7E3]/80 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#24352F] whitespace-nowrap">
              Explore project
            </span>
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[#E9EEEA] text-[#24352F] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
            >
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
