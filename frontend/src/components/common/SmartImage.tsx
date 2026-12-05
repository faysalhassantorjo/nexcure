import React, { useState } from 'react';
import { Microscope } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  fallbackLabel,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative overflow-hidden bg-[#E9EEEA] border border-[#E3E7E3] flex flex-col items-center justify-center p-6 text-center ${aspectClassName} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(#89968D 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />
        <Microscope className="w-6 h-6 text-[#24352F] relative z-10 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#28312D] relative z-10 max-w-[22ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E9EEEA] ${aspectClassName} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 ease-out"
      />
    </div>
  );
}
