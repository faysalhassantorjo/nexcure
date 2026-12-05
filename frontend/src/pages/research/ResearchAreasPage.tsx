import React, { useMemo, useState } from 'react';
import { useLabData } from '@/src/hooks/useLabData';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { ResearchAreaCard } from '@/src/components/cards/ResearchAreaCard';
import { EmptyState } from '@/src/components/common/EmptyState';

export function ResearchAreasPage() {
  const { researchAreas } = useLabData();
  const [query, setQuery] = useState('');

  const filteredAreas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return researchAreas;
    return researchAreas.filter(
      (area) =>
        area.title.toLowerCase().includes(q) ||
        area.summary.toLowerCase().includes(q) ||
        area.topics.some((t) => t.toLowerCase().includes(q))
    );
  }, [researchAreas, query]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Research Domain' }]} />

      <div className="mt-5 pb-8 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-[32px] md:text-[40px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
            Research Domain
          </h1>
          <p className="mt-2.5 text-sm md:text-[15px] text-[#69736D] leading-relaxed">
            Select a domain to browse its active investigations, completed studies, and associated
            researchers.
          </p>
        </div>
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search domains or topics..."
          label="Search research domains"
          className="w-full lg:w-80"
        />
      </div>

      <section className="mt-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-medium text-[#28312D]">
            All Domains{' '}
            <span className="text-sm font-normal text-[#69736D] tabular-nums ml-1">
              ({filteredAreas.length})
            </span>
          </h2>
        </div>

        {filteredAreas.length === 0 ? (
          <EmptyState
            title="No matching research domains"
            description="Try clearing your search query or exploring another scientific topic."
            actionLabel="Reset search"
            onAction={() => setQuery('')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAreas.map((area) => (
              <ResearchAreaCard key={area.id} area={area} layout="compact" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
