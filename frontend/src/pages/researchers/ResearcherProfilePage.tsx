import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ExternalLink,
  Mail,
  Globe,
  BookOpen,
  GraduationCap,
  Code2,
  Linkedin,
  FileText,
  BookmarkCheck,
  ArrowRight,
} from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { EmptyState } from '@/src/components/common/EmptyState';

export function ResearcherProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    getResearcherBySlug,
    getResearchAreaById,
    getActiveAssignmentsForResearcher,
    getProjectsForResearcher,
  } = useLabData();

  const researcher = slug ? getResearcherBySlug(slug) : undefined;

  if (!researcher) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
        <EmptyState
          title="Researcher portfolio not found"
          description="The requested profile does not exist in the NexCure directory."
          actionLabel="Return to directory"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const division = getResearchAreaById(researcher.divisionAreaId);
  const assignments = getActiveAssignmentsForResearcher(researcher.id);
  const assignedProjects = getProjectsForResearcher(researcher.id);

  const portfolioLinks = [
    {
      key: 'orcid',
      label: 'ORCID Registry',
      shortLabel: 'ORCID',
      url: researcher.links.orcid,
      icon: BookmarkCheck,
      meta: 'Persistent Researcher ID',
    },
    {
      key: 'googleScholar',
      label: 'Google Scholar',
      shortLabel: 'Google Scholar',
      url: researcher.links.googleScholar,
      icon: GraduationCap,
      meta: 'Citations & Indices',
    },
    {
      key: 'semanticScholar',
      label: 'Semantic Scholar',
      shortLabel: 'Semantic Scholar',
      url: researcher.links.semanticScholar,
      icon: BookOpen,
      meta: 'Indexed Literature',
    },
    {
      key: 'researchGate',
      label: 'ResearchGate',
      shortLabel: 'ResearchGate',
      url: researcher.links.researchGate,
      icon: BookOpen,
      meta: 'Preprints & Q&A',
    },
    {
      key: 'github',
      label: 'GitHub',
      shortLabel: 'GitHub',
      url: researcher.links.github,
      icon: Code2,
      meta: 'Open Source & Benchmarks',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      shortLabel: 'LinkedIn',
      url: researcher.links.linkedin,
      icon: Linkedin,
      meta: 'Professional Network',
    },
    {
      key: 'website',
      label: 'Personal / Lab Website',
      shortLabel: 'Website',
      url: researcher.links.website,
      icon: Globe,
      meta: 'Academic Homepage',
    },
    {
      key: 'cvUrl',
      label: 'Curriculum Vitae (CV)',
      shortLabel: 'CV',
      url: researcher.links.cvUrl,
      icon: FileText,
      meta: 'Academic Dossier PDF',
    },
  ].filter((item): item is Omit<typeof item, 'url'> & { url: string } => Boolean(item.url));

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Researchers', to: '/researchers' },
          { label: researcher.name },
        ]}
      />

      {/* Portfolio Header */}
      <header className="mt-6 pb-10 border-b border-[#E3E7E3] flex flex-col lg:flex-row lg:items-start justify-between gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <ResearcherPortrait researcher={researcher} size="lg" />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D]">
                Researcher Portfolio
              </span>
              <span aria-hidden="true" className="text-[#8A928D]">·</span>
              <StatusBadge status={researcher.status} />
              {division && (
                <>
                  <span aria-hidden="true" className="text-[#8A928D]">·</span>
                  <Link
                    to={`/research/${division.slug}`}
                    className="text-xs font-medium text-[#24352F] hover:underline"
                  >
                    {division.title}
                  </Link>
                </>
              )}
            </div>
            <h1 className="text-[32px] md:text-[38px] font-medium tracking-[-0.02em] leading-[1.15] text-[#28312D]">
              {researcher.name}
            </h1>
            <p className="text-base text-[#69736D]">{researcher.professionalTitle}</p>
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-[#69736D]">
              <a
                href={`mailto:${researcher.email}`}
                className="inline-flex items-center gap-1.5 text-[#28312D] hover:text-[#24352F] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 text-[#69736D]" />
                <span>{researcher.email}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:max-w-md lg:justify-end">
          {portfolioLinks.map((link) => (
            <a
              key={link.key}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E3E7E3] rounded-[8px] text-xs font-medium text-[#28312D] hover:bg-[#F0F2EF] hover:border-[#C5CFC7] transition-colors"
            >
              <span>{link.shortLabel}</span>
              <ExternalLink className="w-3 h-3 text-[#8A928D]" />
            </a>
          ))}
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Portfolio Column */}
        <div className="lg:col-span-8 space-y-10">
          <section>
            <h2 className="text-lg font-medium text-[#28312D] mb-3">Scientific Biography</h2>
            <p className="text-[15px] leading-[1.75] text-[#69736D]">{researcher.biography}</p>
          </section>

          {/* Portfolio & Academic Links Directory */}
          <section className="pt-8 border-t border-[#E3E7E3]">
            <h2 className="text-lg font-medium text-[#28312D] mb-4">
              Portfolio &amp; Academic Profiles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`mailto:${researcher.email}`}
                className="bg-white border border-[#E3E7E3] rounded-[10px] p-4 flex items-center justify-between gap-3 hover:border-[#C5CFC7] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-[8px] bg-[#E9EEEA] border border-[#D4DDD6] flex items-center justify-center text-[#24352F] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#28312D]">Direct Institutional Email</p>
                    <p className="text-xs text-[#69736D] truncate">{researcher.email}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8A928D] shrink-0" />
              </a>

              {portfolioLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.key}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white border border-[#E3E7E3] rounded-[10px] p-4 flex items-center justify-between gap-3 hover:border-[#C5CFC7] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-[8px] bg-[#F6F7F5] border border-[#E3E7E3] flex items-center justify-center text-[#24352F] shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#28312D] group-hover:text-[#24352F]">
                          {item.label}
                        </p>
                        <p className="text-xs text-[#69736D] truncate">{item.meta}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#8A928D] group-hover:text-[#24352F] shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>

          <section className="pt-8 border-t border-[#E3E7E3]">
            <h2 className="text-lg font-medium text-[#28312D] mb-4">Research Projects</h2>
            {assignedProjects.length === 0 ? (
              <p className="text-sm text-[#69736D]">No active project allocations recorded.</p>
            ) : (
              <div className="space-y-3">
                {assignedProjects.map(({ project, role, task }) => (
                  <div
                    key={project.id}
                    className="bg-white border border-[#E3E7E3] rounded-[10px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736D]">
                        <span className="font-mono tabular-nums">{project.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#24352F]">{role}</span>
                        <span aria-hidden="true">·</span>
                        <StatusBadge status={project.status} />
                      </div>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="text-base font-medium text-[#28312D] hover:text-[#24352F] hover:underline block"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-[#69736D] leading-relaxed">
                        <span className="font-medium text-[#28312D]">Task:</span> {task}
                      </p>
                    </div>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#24352F] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Project Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Academic Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-6">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-3">
                Organizational Appointments
              </h2>
              {assignments.length === 0 ? (
                <p className="text-sm text-[#69736D]">{researcher.professionalTitle}</p>
              ) : (
                <ul className="space-y-3">
                  {assignments.map((a) => {
                    const div = a.divisionAreaId ? getResearchAreaById(a.divisionAreaId) : undefined;
                    return (
                      <li key={a.id} className="text-sm">
                        <p className="font-medium text-[#28312D]">{a.role.title}</p>
                        <p className="text-xs text-[#69736D] mt-0.5">
                          {div ? `${div.shortTitle} · ` : ''}
                          Since <span className="font-mono tabular-nums">{a.startDate}</span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="pt-5 border-t border-[#E3E7E3]">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2.5">
                Research Interests
              </h2>
              <p className="text-sm text-[#28312D] leading-relaxed">
                {researcher.researchInterests.join(' · ')}
              </p>
            </div>

            <div className="pt-5 border-t border-[#E3E7E3]">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-2.5">
                Methods &amp; Expertise
              </h2>
              <p className="text-sm text-[#69736D] leading-relaxed">
                {researcher.expertise.join(' · ')}
              </p>
            </div>

            <div className="pt-5 border-t border-[#E3E7E3]">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D] mb-3">
                Education
              </h2>
              <ul className="space-y-3">
                {researcher.education.map((edu, idx) => (
                  <li key={idx} className="text-sm">
                    <p className="font-medium text-[#28312D]">
                      {edu.degree} in {edu.field}
                    </p>
                    <p className="text-xs text-[#69736D] mt-0.5">
                      {edu.institution} · <span className="font-mono tabular-nums">{edu.year}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
