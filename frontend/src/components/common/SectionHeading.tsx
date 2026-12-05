import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  description,
  actionLabel,
  actionTo,
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${className}`}>
      <div className="max-w-2xl">
        {kicker && (
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#69736D] mb-2">
            {kicker}
          </p>
        )}
        <h2 className="text-[28px] md:text-[34px] font-medium tracking-[-0.02em] leading-[1.18] text-[#28312D]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[15px] md:text-[16px] leading-[1.6] text-[#69736D]">
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] hover:text-[#1B2924] group whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
