import React from 'react';
import { Researcher } from '@/src/types/research';

interface ResearcherPortraitProps {
  researcher: Pick<Researcher, 'name' | 'initials' | 'avatarTone' | 'professionalTitle'>;
  size?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

const TONE_MAP: Record<Researcher['avatarTone'], { bg: string; fg: string; line: string }> = {
  forest: { bg: 'bg-[#24352F]', fg: 'text-[#F6F7F5]', line: 'border-[#3C524A]' },
  sage: { bg: 'bg-[#E9EEEA]', fg: 'text-[#24352F]', line: 'border-[#D2DCD4]' },
  stone: { bg: 'bg-[#F0F2EF]', fg: 'text-[#28312D]', line: 'border-[#DCE0DC]' },
  slate: { bg: 'bg-[#E6ECEB]', fg: 'text-[#24352F]', line: 'border-[#CFD9D7]' },
};

export function ResearcherPortrait({
  researcher,
  size = 'md',
  className = '',
}: ResearcherPortraitProps) {
  const tone = TONE_MAP[researcher.avatarTone] ?? TONE_MAP.sage;

  const dimensions =
    size === 'sm'
      ? 'w-10 h-10 text-xs rounded-[8px]'
      : size === 'lg'
      ? 'w-24 h-24 text-2xl rounded-[12px]'
      : size === 'full'
      ? 'w-full h-full text-xl sm:text-2xl rounded-none'
      : 'w-14 h-14 text-sm rounded-[10px]';

  return (
    <div
      className={`relative shrink-0 overflow-hidden ${
        size === 'full' ? '' : `border ${tone.line}`
      } ${tone.bg} ${tone.fg} ${dimensions} flex items-center justify-center font-medium tracking-tight select-none ${className}`}
      aria-label={`Portrait plate for ${researcher.name}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-20"
      >
        <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="0.75" />
        <path d="M32 4V60M4 32H60" stroke="currentColor" strokeWidth="0.6" />
      </svg>
      <span className="relative z-10 font-mono">{researcher.initials}</span>
    </div>
  );
}
