import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  Dna,
  FlaskConical,
  HeartPulse,
  Microscope,
  Network,
  Sprout,
} from 'lucide-react';
import { ResearchArea } from '@/src/types/research';
import { SmartImage } from '@/src/components/common/SmartImage';

interface ResearchAreaCardProps {
  area: ResearchArea;
  projectCount?: number;
  layout?: 'vertical' | 'horizontal' | 'compact';
}

export function getDivisionIcon(area: ResearchArea) {
  const key = `${area.id} ${area.slug} ${area.title}`.toLowerCase();
  if (key.includes('bioinfo') || key.includes('biology') || key.includes('genom')) {
    return Dna;
  }
  if (key.includes('agri') || key.includes('crop') || key.includes('plant')) {
    return Sprout;
  }
  if (key.includes('vision') || key.includes('imaging') || key.includes('microscop')) {
    return Microscope;
  }
  if (key.includes('medical') || key.includes('clinical') || key.includes('informatics')) {
    return HeartPulse;
  }
  if (key.includes('system') || key.includes('workflow') || key.includes('network')) {
    return Network;
  }
  if (key.includes('ai') || key.includes('machine') || key.includes('learning')) {
    return BrainCircuit;
  }
  return FlaskConical;
}

export function ResearchAreaCard({
  area,
  projectCount = 0,
  layout = 'vertical',
}: ResearchAreaCardProps) {
  if (layout === 'compact') {
    const Icon = getDivisionIcon(area);
    return (
      <Link
        to={`/research/${area.slug}`}
        className="group bg-white border border-[#E3E7E3] rounded-[12px] p-4 flex flex-col justify-between gap-3.5 hover:border-[#24352F] hover:shadow-[0_6px_18px_rgba(36,53,47,0.08)] hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
      >
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-[10px] bg-[#E9EEEA] text-[#24352F] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
          >
            <Icon className="w-5 h-5" strokeWidth={1.65} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-[#28312D] group-hover:text-[#24352F] leading-snug line-clamp-2 transition-colors">
              {area.title}
            </h3>
            <p className="mt-1 text-xs text-[#69736D] line-clamp-1">{area.summary}</p>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#E3E7E3]/80 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#24352F] whitespace-nowrap">
            View project works
          </span>
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-full bg-[#E9EEEA] text-[#24352F] group-hover:bg-[#24352F] group-hover:text-white flex items-center justify-center transition-colors duration-150 shrink-0"
          >
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    );
  }

  if (layout === 'horizontal') {
    return (
      <article className="group bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#C5CFC7] transition-colors duration-200">
        <Link
          to={`/research/${area.slug}`}
          className="sm:col-span-5 block overflow-hidden bg-[#E9EEEA]"
        >
          <SmartImage
            src={area.coverImage}
            alt={area.title}
            aspectClassName="aspect-[4/3] sm:h-full sm:aspect-auto"
            className="group-hover:[&_img]:scale-[1.03]"
            fallbackLabel={area.shortTitle}
          />
        </Link>
        <div className="sm:col-span-7 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#69736D] font-mono tabular-nums mb-2">
              <span>{area.code}</span>
              <span aria-hidden="true">·</span>
              <span>{projectCount} {projectCount === 1 ? 'Project' : 'Projects'}</span>
            </div>
            <h3 className="text-lg font-medium text-[#28312D] leading-snug group-hover:text-[#24352F] transition-colors">
              <Link to={`/research/${area.slug}`}>{area.title}</Link>
            </h3>
            <p className="mt-2 text-sm text-[#69736D] leading-relaxed line-clamp-2">
              {area.summary}
            </p>
            <p className="mt-3 text-xs text-[#8A928D] leading-relaxed">
              {area.topics.slice(0, 3).join(' · ')}
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E3E7E3]">
            <Link
              to={`/research/${area.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] group/link"
            >
              <span>Explore division</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-[#E3E7E3] rounded-[12px] overflow-hidden flex flex-col hover:border-[#C5CFC7] transition-colors duration-200">
      <Link to={`/research/${area.slug}`} className="block overflow-hidden bg-[#E9EEEA]">
        <SmartImage
          src={area.coverImage}
          alt={area.title}
          aspectClassName="aspect-[16/10]"
          className="group-hover:[&_img]:scale-[1.025]"
          fallbackLabel={area.shortTitle}
        />
      </Link>
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#69736D] font-mono tabular-nums mb-2.5">
            <span>{area.code}</span>
            <span aria-hidden="true">·</span>
            <span>{projectCount} {projectCount === 1 ? 'Project' : 'Projects'}</span>
          </div>
          <h3 className="text-xl font-medium text-[#28312D] tracking-[-0.01em] leading-snug group-hover:text-[#24352F] transition-colors">
            <Link to={`/research/${area.slug}`}>{area.title}</Link>
          </h3>
          <p className="mt-2.5 text-sm text-[#69736D] leading-relaxed">{area.summary}</p>
          <p className="mt-4 text-xs text-[#8A928D] leading-relaxed">
            {area.topics.join(' · ')}
          </p>
        </div>
        <div className="mt-6 pt-4 border-t border-[#E3E7E3]">
          <Link
            to={`/research/${area.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] group/link"
          >
            <span>Explore area</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/link:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
