import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, ArrowRight } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { OrganizationalCategory, ResearchArea, Researcher } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SearchInput } from '@/src/components/common/SearchInput';
import { ResearcherCard } from '@/src/components/cards/ResearcherCard';
import { EmptyState } from '@/src/components/common/EmptyState';

const POSITION_GROUP_ORDER: OrganizationalCategory[] = [
  'Executive Leadership',
  'Scientific Advisors',
  'Advisory Board',
  'Research Division Heads',
  'Scientific Research Team',
];

const GROUP_DESCRIPTIONS: Record<string, string> = {
  'Executive Leadership':
    'Institutional leadership guiding scientific direction, governance, and integrity.',
  'Scientific Advisors':
    'Senior counsel advising methodology, clinical ethics, and long-horizon validation.',
  'Advisory Board':
    'External academic and industry oversight supporting open benchmarks and translation.',
  'Research Division Heads':
    'Division leads directing core research programs across NexCure’s scientific domains.',
  'Scientific Research Team':
    'Principal scientists, senior researchers, fellows, and investigators executing lab studies.',
  'Members & Affiliates':
    'Registered portal members and contributing collaborators without an appointed position.',
};

interface RankedResearcherEntry {
  researcher: Researcher;
  division?: ResearchArea;
  roleTitle: string;
  rankOrder: number;
  projectCount: number;
  publicationCount: number;
}

interface PositionGroupSection {
  id: string;
  name: string;
  description: string;
  entries: RankedResearcherEntry[];
}

export function ResearchersPage() {
  const {
    researchers,
    organizationalRoles,
    roleAssignments,
    getResearchAreaById,
    getProjectsForResearcher,
    getPublicationsByResearcher,
  } = useLabData();

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const roleMap = useMemo(
    () => new Map(organizationalRoles.map((role) => [role.id, role])),
    [organizationalRoles]
  );

  const groupedSections = useMemo<PositionGroupSection[]>(() => {
    const q = query.trim().toLowerCase();
    const bucketMap = new Map<string, RankedResearcherEntry[]>();

    for (const groupName of [...POSITION_GROUP_ORDER, 'Members & Affiliates']) {
      bucketMap.set(groupName, []);
    }

    for (const researcher of researchers) {
      const activeRoles = roleAssignments
        .filter((ra) => ra.researcherId === researcher.id && ra.active)
        .map((ra) => {
          const role = roleMap.get(ra.roleId);
          return role ? { assignment: ra, role } : null;
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => a.role.rankOrder - b.role.rankOrder);

      const primary = activeRoles[0];
      const groupName = primary ? primary.role.category : 'Members & Affiliates';
      const roleTitle = primary ? primary.role.title : researcher.professionalTitle;
      const rankOrder = primary ? primary.role.rankOrder : 999;
      const division = getResearchAreaById(
        primary?.assignment.divisionAreaId ?? researcher.divisionAreaId
      );

      if (q) {
        const matches =
          researcher.name.toLowerCase().includes(q) ||
          researcher.professionalTitle.toLowerCase().includes(q) ||
          roleTitle.toLowerCase().includes(q) ||
          groupName.toLowerCase().includes(q) ||
          (division?.title.toLowerCase().includes(q) ?? false) ||
          researcher.researchInterests.some((i) => i.toLowerCase().includes(q)) ||
          researcher.expertise.some((e) => e.toLowerCase().includes(q));
        if (!matches) continue;
      }

      bucketMap.get(groupName)?.push({
        researcher,
        division,
        roleTitle,
        rankOrder,
        projectCount: getProjectsForResearcher(researcher.id).length,
        publicationCount: getPublicationsByResearcher(researcher.id).length,
      });
    }

    const orderedNames = [...POSITION_GROUP_ORDER, 'Members & Affiliates'];
    const sections: PositionGroupSection[] = [];

    for (const name of orderedNames) {
      const entries = bucketMap.get(name) ?? [];
      if (entries.length === 0) continue;

      entries.sort((a, b) => {
        if (a.rankOrder !== b.rankOrder) return a.rankOrder - b.rankOrder;
        return a.researcher.name.localeCompare(b.researcher.name);
      });

      sections.push({
        id: `group-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name,
        description: GROUP_DESCRIPTIONS[name] ?? '',
        entries,
      });
    }

    return sections;
  }, [
    researchers,
    roleAssignments,
    roleMap,
    query,
    getResearchAreaById,
    getProjectsForResearcher,
    getPublicationsByResearcher,
  ]);

  const totalVisible = useMemo(
    () => groupedSections.reduce((sum, s) => sum + s.entries.length, 0),
    [groupedSections]
  );

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Researchers' }]} />

      <div className="mt-6 pb-8 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
            Researchers &amp; Scientific Team
          </h1>
          <p className="mt-3 text-base text-[#69736D] leading-relaxed">
            Complete directory of NexCure principal scientists, advisors, division heads, and
            research fellows organized by position group in institutional rank order.
          </p>
        </div>
        <Link
          to="/organization"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] hover:underline whitespace-nowrap shrink-0"
        >
          <span>View organizational structure</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Directory Controls & Position Group Jump Bar */}
      <div className="py-5 border-b border-[#E3E7E3] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search by name, position, division, or focus..."
            label="Search researchers"
            className="w-full sm:w-80"
          />

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-[#69736D] tabular-nums whitespace-nowrap">
              {totalVisible} {totalVisible === 1 ? 'researcher' : 'researchers'} across{' '}
              {groupedSections.length}{' '}
              {groupedSections.length === 1 ? 'position group' : 'position groups'}
            </span>
            <div className="inline-flex items-center p-1 bg-[#F0F2EF] border border-[#E3E7E3] rounded-[8px]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-1.5 rounded-[6px] transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-[#24352F] shadow-xs' : 'text-[#69736D]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-1.5 rounded-[6px] transition-colors ${
                  viewMode === 'list' ? 'bg-white text-[#24352F] shadow-xs' : 'text-[#69736D]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {groupedSections.length > 1 && (
          <nav
            aria-label="Position groups in rank order"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#69736D]"
          >
            {groupedSections.map((group, idx) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="inline-flex items-center gap-1.5 hover:text-[#24352F] transition-colors whitespace-nowrap"
              >
                <span className="font-mono tabular-nums text-[#8A928D]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="font-medium text-[#28312D] hover:text-[#24352F]">
                  {group.name}
                </span>
                <span className="font-mono tabular-nums text-[#8A928D]">
                  ({group.entries.length})
                </span>
              </a>
            ))}
          </nav>
        )}
      </div>

      {/* Position Groups in Rank Order */}
      <div className="mt-10 space-y-14">
        {groupedSections.length === 0 ? (
          <EmptyState
            title="No researchers match your search"
            description="Clear the search field to display all researchers organized by position group."
            actionLabel="Show all researchers"
            onAction={() => setQuery('')}
          />
        ) : (
          groupedSections.map((section, idx) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-6">
              <div className="pb-3 border-b border-[#E3E7E3] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-mono tabular-nums text-[#69736D]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h2 className="text-xl font-medium text-[#28312D]">{section.name}</h2>
                  </div>
                  {section.description && (
                    <p className="text-xs text-[#69736D] mt-1">{section.description}</p>
                  )}
                </div>
                <span className="text-xs font-mono tabular-nums text-[#69736D] whitespace-nowrap">
                  {section.entries.length}{' '}
                  {section.entries.length === 1 ? 'member' : 'members'}
                </span>
              </div>

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {section.entries.map((entry) => (
                    <ResearcherCard
                      key={entry.researcher.id}
                      researcher={entry.researcher}
                      division={entry.division}
                      roleTitle={entry.roleTitle}
                      projectCount={entry.projectCount}
                      publicationCount={entry.publicationCount}
                      layout="grid"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {section.entries.map((entry) => (
                    <ResearcherCard
                      key={entry.researcher.id}
                      researcher={entry.researcher}
                      division={entry.division}
                      roleTitle={entry.roleTitle}
                      projectCount={entry.projectCount}
                      publicationCount={entry.publicationCount}
                      layout="list"
                    />
                  ))}
                </div>
              )}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
