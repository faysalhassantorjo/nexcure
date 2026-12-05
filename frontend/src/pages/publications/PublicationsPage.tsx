import React, { useMemo, useState } from 'react';
import { useLabData } from '@/src/hooks/useLabData';
import { PublicationType } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { PublicationItem } from '@/src/components/cards/PublicationItem';
import { EmptyState } from '@/src/components/common/EmptyState';

const PUB_TYPES: PublicationType[] = [
  'Journal Article',
  'Conference Paper',
  'Preprint',
  'Book Chapter',
  'Dataset',
  'Other Research Output',
];

export function PublicationsPage() {
  const { publications, researchAreas, getResearchAreaById, getResearcherById } = useLabData();
  const [query, setQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | PublicationType>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const years = useMemo(
    () => Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a),
    [publications]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications
      .filter((pub) => {
        if (yearFilter !== 'all' && pub.year !== Number(yearFilter)) return false;
        if (areaFilter !== 'all' && pub.researchAreaId !== areaFilter) return false;
        if (typeFilter !== 'all' && pub.type !== typeFilter) return false;
        if (q) {
          const authorNames = pub.authorIds
            .map((id) => getResearcherById(id)?.name ?? '')
            .join(' ')
            .toLowerCase();
          const match =
            pub.title.toLowerCase().includes(q) ||
            pub.venue.toLowerCase().includes(q) ||
            pub.abstract.toLowerCase().includes(q) ||
            authorNames.includes(q) ||
            (pub.doi?.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => (sortOrder === 'newest' ? b.year - a.year : a.year - b.year));
  }, [publications, yearFilter, areaFilter, typeFilter, query, sortOrder, getResearcherById]);

  const reset = () => {
    setQuery('');
    setYearFilter('all');
    setAreaFilter('all');
    setTypeFilter('all');
    setSortOrder('newest');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Publications' }]} />

      <header className="mt-6 pb-8 border-b border-[#E3E7E3]">
        <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
          Publications &amp; Research Outputs
        </h1>
        <p className="mt-3 text-base text-[#69736D] max-w-2xl leading-relaxed">
          Browse peer-reviewed sample records, working preprints, technical book chapters, and
          open scientific datasets produced across NexCure divisions. Records shown below are
          fictional demonstration entries.
        </p>
      </header>

      {/* Filter Bar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E3E7E3]">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search title, author, venue, or DOI..."
            label="Search publications"
            className="w-full sm:w-64"
          />

          <select
            aria-label="Filter by year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by research area"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Research Areas</option>
            {researchAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.shortTitle}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by publication type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | PublicationType)}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="all">All Types</option>
            {PUB_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <span className="text-xs text-[#69736D] tabular-nums whitespace-nowrap">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>
          <select
            aria-label="Sort publications"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="h-10 px-3 bg-white border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:border-[#24352F] focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No publications match the selected filters"
            description="No sample records match this combination of year, division, and output type."
            actionLabel="Clear filters"
            onAction={reset}
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((pub) => (
              <PublicationItem
                key={pub.id}
                publication={pub}
                authors={pub.authorIds
                  .map((id) => getResearcherById(id))
                  .filter((r): r is NonNullable<typeof r> => Boolean(r))}
                area={getResearchAreaById(pub.researchAreaId)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
