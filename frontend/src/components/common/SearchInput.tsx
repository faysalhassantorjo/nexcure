import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  label = 'Search',
  className = '',
}: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <label className="sr-only">{label}</label>
      <Search
        className="w-4 h-4 text-[#8A928D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 pl-10 pr-9 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] placeholder:text-[#8A928D] focus:border-[#24352F] focus:outline-none transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8A928D] hover:text-[#28312D] rounded-[4px]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
