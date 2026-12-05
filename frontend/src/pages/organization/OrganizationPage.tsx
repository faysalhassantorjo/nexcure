import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { OrganizationalCategory } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';

const CATEGORY_ORDER: OrganizationalCategory[] = [
  'Executive Leadership',
  'Scientific Advisors',
  'Advisory Board',
  'Research Division Heads',
  'Scientific Research Team',
];

export function OrganizationPage() {
  const {
    organizationalRoles,
    roleAssignments,
    getResearcherById,
    getResearchAreaById,
  } = useLabData();

  // Strictly show only categories and roles that have active assigned researchers
  const sections = CATEGORY_ORDER.map((category) => {
    const rolesInCategory = organizationalRoles
      .filter((r) => r.category === category)
      .sort((a, b) => a.rankOrder - b.rankOrder)
      .map((role) => {
        const activePeople = roleAssignments
          .filter((ra) => ra.roleId === role.id && ra.active)
          .map((ra) => {
            const researcher = getResearcherById(ra.researcherId);
            const division = ra.divisionAreaId
              ? getResearchAreaById(ra.divisionAreaId)
              : undefined;
            return researcher ? { assignment: ra, researcher, division } : null;
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        return { role, activePeople };
      })
      .filter((entry) => entry.activePeople.length > 0);

    return { category, rolesInCategory };
  }).filter((section) => section.rolesInCategory.length > 0);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Researchers', to: '/researchers' },
          { label: 'Organizational Structure' },
        ]}
      />

      <header className="mt-6 pb-10 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
            Organizational Structure
          </h1>
          <p className="mt-3 text-base text-[#69736D] leading-relaxed">
            Hierarchical leadership, advisory oversight, and division heads guiding scientific
            programs across NexCure Research Lab. Only currently occupied appointments are listed.
          </p>
        </div>
        <Link
          to="/portal/organizational-roles"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] hover:underline whitespace-nowrap shrink-0"
        >
          <span>Manage appointments in Portal</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      <div className="mt-10 space-y-14">
        {sections.map((section) => (
          <section key={section.category} className="space-y-6">
            <div className="pb-3 border-b border-[#E3E7E3]">
              <h2 className="text-xl font-medium text-[#28312D]">{section.category}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {section.rolesInCategory.flatMap(({ role, activePeople }) =>
                activePeople.map(({ assignment, researcher, division }) => (
                  <article
                    key={assignment.id}
                    className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#24352F] mb-3">{role.title}</p>
                      <div className="flex items-start gap-3.5">
                        <ResearcherPortrait researcher={researcher} size="md" />
                        <div className="min-w-0">
                          <h3 className="text-base font-medium text-[#28312D]">
                            <Link
                              to={`/researchers/${researcher.slug}`}
                              className="hover:text-[#24352F] hover:underline"
                            >
                              {researcher.name}
                            </Link>
                          </h3>
                          <p className="text-xs text-[#69736D] mt-0.5 leading-snug">
                            {division ? division.title : researcher.professionalTitle}
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-xs text-[#69736D] leading-relaxed">
                        {role.description}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-[#E3E7E3] flex items-center justify-between text-xs text-[#8A928D]">
                      <span className="font-mono tabular-nums">
                        Appointed {assignment.startDate}
                      </span>
                      <Link
                        to={`/researchers/${researcher.slug}`}
                        className="font-medium text-[#24352F] hover:underline"
                      >
                        Profile
                      </Link>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
