import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  to?: string;
}

export function Logo({ variant = 'dark', compact = false, to = '/' }: LogoProps) {
  const strokeColor = variant === 'dark' ? '#24352F' : '#FFFFFF';
  const accentStroke = variant === 'dark' ? '#89968D' : '#B7C4BB';
  const primaryText = variant === 'dark' ? 'text-[#24352F]' : 'text-white';
  const subText = variant === 'dark' ? 'text-[#69736D]' : 'text-[#C8D2CB]';

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
      >
        <rect
          x="2.5"
          y="2.5"
          width="27"
          height="27"
          rx="6"
          stroke={strokeColor}
          strokeWidth="1.4"
        />
        <path
          d="M16 7.5V24.5M7.5 16H24.5"
          stroke={accentStroke}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="4.2" stroke={strokeColor} strokeWidth="1.5" />
        <circle cx="16" cy="8.5" r="1.5" fill={strokeColor} />
        <circle cx="16" cy="23.5" r="1.5" fill={strokeColor} />
        <circle cx="8.5" cy="16" r="1.5" fill={strokeColor} />
        <circle cx="23.5" cy="16" r="1.5" fill={strokeColor} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`text-[17px] font-semibold tracking-[-0.02em] ${primaryText}`}>
          NexCure
        </span>
        <span
          className={`text-[9px] font-medium tracking-[0.2em] uppercase mt-0.5 ${subText}`}
        >
          RESEARCH LAB
        </span>
      </span>
    </span>
  );

  return (
    <Link to={to} aria-label="NexCure Research Lab Home" className="inline-flex items-center shrink-0">
      {content}
    </Link>
  );
}
