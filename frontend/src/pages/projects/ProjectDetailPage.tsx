import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Users,
  Mail,
  UserPlus,
  Clock,
} from 'lucide-react';
import { useLabData } from '@/src/hooks/useLabData';
import { ProjectRoleType, Researcher } from '@/src/types/research';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { StatusBadge } from '@/src/components/common/StatusBadge';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ResearcherPortrait } from '@/src/components/common/ResearcherPortrait';
import { ProjectCard } from '@/src/components/cards/ProjectCard';
import { EmptyState } from '@/src/components/common/EmptyState';
import { MarkdownContent } from '@/src/components/common/MarkdownContent';
import { Modal } from '@/src/components/common/Modal';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

interface RosterEntry {
  id: string;
  researcher: Researcher;
  role: ProjectRoleType;
  task: string;
  joinedDate?: string;
}

const ROLE_ORDER: Record<ProjectRoleType, number> = {
  'Principal Investigator': 0,
  'Research Lead': 1,
  Contributor: 2,
  Advisor: 3,
};

interface RoleSectionConfig {
  role: ProjectRoleType;
  pluralTitle: string;
  singularTitle: string;
}

const ROLE_SECTIONS: RoleSectionConfig[] = [
  {
    role: 'Principal Investigator',
    singularTitle: 'Principal Investigator',
    pluralTitle: 'Principal Investigators',
  },
  {
    role: 'Research Lead',
    singularTitle: 'Research Lead',
    pluralTitle: 'Research Leads',
  },
  {
    role: 'Contributor',
    singularTitle: 'Contributor',
    pluralTitle: 'Contributors',
  },
  {
    role: 'Advisor',
    singularTitle: 'Advisor',
    pluralTitle: 'Advisors',
  },
];

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    currentUser,
    projects,
    getProjectBySlug,
    getResearchAreaById,
    getResearcherById,
    getProjectMembers,
    canEditProject,
    isProjectMember,
    getPendingJoinRequestForUserProject,
    submitJoinRequest,
  } = useLabData();
  const { showToast } = useToast();
  const [selectedMember, setSelectedMember] = useState<RosterEntry | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [requestedRole, setRequestedRole] = useState<ProjectRoleType>('Contributor');
  const [joinMessage, setJoinMessage] = useState('');

  const project = slug ? getProjectBySlug(slug) : undefined;
  const editable = project ? canEditProject(project.id) : false;
  const isMember = project ? isProjectMember(project.id) : false;
  const pendingJoinRequest = project
    ? getPendingJoinRequestForUserProject(currentUser.id, project.id)
    : undefined;

  const members = project ? getProjectMembers(project.id) : [];

  const roster = useMemo<RosterEntry[]>(() => {
    if (!project) return [];
    const list: RosterEntry[] = members.map((m) => ({
      id: m.id,
      researcher: m.researcher,
      role: m.role,
      task: m.task,
      joinedDate: m.joinedDate,
    }));

    const pi = getResearcherById(project.principalInvestigatorId);
    const lead = getResearcherById(project.researchLeadId);

    if (pi && !list.some((item) => item.researcher.id === pi.id)) {
      list.unshift({
        id: `pi-${pi.id}`,
        researcher: pi,
        role: 'Principal Investigator',
        task: 'Overall scientific direction, experimental governance, and publication oversight',
      });
    }
    if (lead && !list.some((item) => item.researcher.id === lead.id)) {
      list.push({
        id: `lead-${lead.id}`,
        researcher: lead,
        role: 'Research Lead',
        task: 'Technical execution, team coordination, and primary empirical pipeline',
      });
    }

    return list.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
  }, [project, members, getResearcherById]);

  if (!project) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
        <EmptyState
          title="Research project not found"
          description="The requested project dossier is unavailable or has moved."
          actionLabel="Browse all projects"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const area = getResearchAreaById(project.researchAreaId);

  const groupedSections = ROLE_SECTIONS.map((section) => {
    const items = roster.filter((m) => m.role === section.role);
    return {
      ...section,
      items,
      heading: items.length === 1 ? section.singularTitle : section.pluralTitle,
    };
  }).filter((section) => section.items.length > 0);

  const leadershipSections = groupedSections.filter(
    (s) => s.role === 'Principal Investigator' || s.role === 'Research Lead'
  );
  const supportingSections = groupedSections.filter(
    (s) => s.role === 'Contributor' || s.role === 'Advisor'
  );

  const relatedProjects = projects
    .filter((p) => p.id !== project.id && p.researchAreaId === project.researchAreaId)
    .slice(0, 2);

  const selectedDivision = selectedMember
    ? getResearchAreaById(selectedMember.researcher.divisionAreaId)
    : undefined;

  const selectedPortfolioLinks = selectedMember
    ? [
        { label: 'ORCID', url: selectedMember.researcher.links.orcid },
        { label: 'Google Scholar', url: selectedMember.researcher.links.googleScholar },
        { label: 'Semantic Scholar', url: selectedMember.researcher.links.semanticScholar },
        { label: 'ResearchGate', url: selectedMember.researcher.links.researchGate },
        { label: 'GitHub', url: selectedMember.researcher.links.github },
        { label: 'LinkedIn', url: selectedMember.researcher.links.linkedin },
        { label: 'Website', url: selectedMember.researcher.links.website },
        { label: 'CV', url: selectedMember.researcher.links.cvUrl },
      ].filter((item): item is { label: string; url: string } => Boolean(item.url))
    : [];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Projects', to: '/projects' },
          { label: project.code },
        ]}
      />

      {/* Project Header & Hero Split */}
      <header className="mt-6 pb-10 border-b border-[#E3E7E3] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#69736D]">
            <StatusBadge status={project.status} />
            <span className="font-mono tabular-nums">{project.code}</span>
            <span aria-hidden="true">·</span>
            {area && (
              <Link to={`/research/${area.slug}`} className="hover:text-[#24352F] hover:underline">
                {area.title}
              </Link>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Initiated {project.startYear}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Updated {project.lastUpdated}</span>
          </div>

          <h1 className="text-[30px] md:text-[38px] font-medium tracking-[-0.02em] leading-[1.15] text-[#28312D] text-balance">
            {project.title}
          </h1>

          <p className="text-base leading-[1.7] text-[#69736D]">{project.abstract}</p>

          <nav
            aria-label="Project sections"
            className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#24352F]"
          >
            <a href="#research-team" className="hover:underline whitespace-nowrap shrink-0">
              Research Team ({roster.length})
            </a>
            <a href="#project-details" className="hover:underline whitespace-nowrap shrink-0">
              Project Details
            </a>
            <a href="#published-links" className="hover:underline whitespace-nowrap shrink-0">
              Where Published ({project.publishedLinks.length})
            </a>
          </nav>
        </div>

        <div className="lg:col-span-5">
          <div className="border border-[#E3E7E3] rounded-[12px] overflow-hidden bg-white">
            <SmartImage
              src={project.coverImage}
              alt={project.title}
              aspectClassName="aspect-[4/3]"
              fallbackLabel={project.title}
            />
          </div>
        </div>
      </header>

      {/* Research Team — Separate Role Blocks with Clean Unboxed Member Rows */}
      <section
        id="research-team"
        className="py-10 border-b border-[#E3E7E3] scroll-mt-24 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#69736D] mb-1.5 inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#24352F]" />
              <span>Project Investigators &amp; Contributors</span>
            </p>
            <h2 className="text-2xl font-medium tracking-[-0.015em] text-[#28312D]">
              Research Team
            </h2>
          </div>
          <p className="text-xs text-[#69736D] tabular-nums">
            {roster.length} {roster.length === 1 ? 'member' : 'members'} · Select any member for
            full details
          </p>
        </div>

        {/* Scientific Leadership: Separate Subtle Tonal Blocks */}
        {leadershipSections.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-6 ${
              leadershipSections.length > 1 ? 'md:grid-cols-2' : ''
            }`}
          >
            {leadershipSections.map((section) => {
              const isPI = section.role === 'Principal Investigator';
              return (
                <div
                  key={section.role}
                  className={`rounded-[12px] p-5 ${
                    isPI ? 'bg-[#E9EEEA]/75' : 'bg-[#EEF1EE]'
                  }`}
                >
                  <div
                    className={`flex items-baseline justify-between gap-3 pb-2.5 mb-2.5 border-b ${
                      isPI ? 'border-[#D2DCD4]' : 'border-[#DCE1DC]'
                    }`}
                  >
                    <h3 className="text-sm font-semibold text-[#24352F]">{section.heading}</h3>
                    <span className="text-xs text-[#69736D] tabular-nums">
                      {section.items.length} {section.items.length === 1 ? 'member' : 'members'}
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-1 gap-1.5 ${
                      section.items.length > 1 ? 'sm:grid-cols-2' : ''
                    }`}
                  >
                    {section.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedMember(item)}
                        className="group w-full px-2.5 py-2 min-h-[52px] rounded-[8px] hover:bg-white/85 text-left flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ResearcherPortrait researcher={item.researcher} size="sm" />
                          <span className="text-[15px] font-medium text-[#28312D] group-hover:text-[#24352F] truncate">
                            {item.researcher.name}
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8A928D] group-hover:text-[#24352F] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Supporting Roles: Open Unboxed Role Blocks on Canvas */}
        {supportingSections.map((section) => (
          <div key={section.role}>
            <div className="flex items-baseline justify-between gap-3 pb-2.5 mb-3 border-b border-[#DCE1DC]">
              <h3 className="text-sm font-semibold text-[#28312D]">{section.heading}</h3>
              <span className="text-xs text-[#69736D] tabular-nums">
                {section.items.length} {section.items.length === 1 ? 'member' : 'members'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-1.5">
              {section.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedMember(item)}
                  className="group px-2.5 py-2 min-h-[52px] rounded-[8px] hover:bg-white text-left flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24352F]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ResearcherPortrait researcher={item.researcher} size="sm" />
                    <span className="text-[15px] font-medium text-[#28312D] group-hover:text-[#24352F] truncate">
                      {item.researcher.name}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8A928D]/80 group-hover:text-[#24352F] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Team Member Detail Pop-Up Modal */}
      <Modal
        open={selectedMember !== null}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.researcher.name ?? ''}
        subtitle={selectedMember?.researcher.professionalTitle}
        maxWidthClass="max-w-xl"
      >
        {selectedMember && (
          <div className="space-y-6">
            {/* Identity Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#E3E7E3]">
              <ResearcherPortrait
                researcher={selectedMember.researcher}
                size="lg"
                className="w-16 h-16 text-base"
              />
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#69736D]">
                  <StatusBadge status={selectedMember.researcher.status} />
                  {selectedDivision && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedDivision.title}</span>
                    </>
                  )}
                </div>
                <a
                  href={`mailto:${selectedMember.researcher.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-[#24352F] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 text-[#69736D]" />
                  <span>{selectedMember.researcher.email}</span>
                </a>
              </div>
            </div>

            {/* Project Role & Assigned Task */}
            <div className="bg-[#F6F7F5] rounded-[10px] p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#24352F]">{selectedMember.role}</span>
                {selectedMember.joinedDate && (
                  <span className="font-mono tabular-nums text-[#69736D]">
                    Assigned {selectedMember.joinedDate}
                  </span>
                )}
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#69736D]">Assigned Project Task</p>
                <p className="text-sm text-[#28312D] leading-relaxed mt-0.5">
                  {selectedMember.task}
                </p>
              </div>
            </div>

            {/* Biography */}
            <div>
              <h3 className="text-xs font-semibold text-[#69736D] mb-1.5">Biography</h3>
              <p className="text-sm text-[#28312D] leading-relaxed">
                {selectedMember.researcher.biography}
              </p>
            </div>

            {/* Interests & Expertise */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E3E7E3]">
              <div>
                <h4 className="text-xs font-semibold text-[#69736D] mb-1">Research Interests</h4>
                <p className="text-xs text-[#28312D] leading-relaxed">
                  {selectedMember.researcher.researchInterests.join(' · ')}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#69736D] mb-1">
                  Methods &amp; Expertise
                </h4>
                <p className="text-xs text-[#69736D] leading-relaxed">
                  {selectedMember.researcher.expertise.join(' · ')}
                </p>
              </div>
            </div>

            {/* Portfolio External Links */}
            {selectedPortfolioLinks.length > 0 && (
              <div className="pt-4 border-t border-[#E3E7E3]">
                <h4 className="text-xs font-semibold text-[#69736D] mb-2">
                  Academic &amp; Portfolio Links
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedPortfolioLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#28312D] bg-[#F6F7F5] rounded-[6px] hover:bg-[#E9EEEA] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 text-[#69736D]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Footer with View Profile CTA */}
            <div className="pt-4 border-t border-[#E3E7E3] flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedMember(null)}
              >
                Close
              </Button>
              <Button
                to={`/researchers/${selectedMember.researcher.slug}`}
                variant="primary"
                size="sm"
                onClick={() => setSelectedMember(null)}
              >
                <span>View Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Project Details (Markdown / Rich Text Only) + Published Links */}
      <div className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section id="project-details" className="lg:col-span-8 scroll-mt-24">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E3E7E3]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D]">
                Research Documentation
              </p>
              <h2 className="text-2xl font-medium text-[#28312D] mt-1">Project Details</h2>
            </div>
          </div>

          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 sm:p-8">
            <MarkdownContent content={project.detailsMarkdown} />
          </div>
        </section>

        {/* Where It Is Published */}
        <aside id="published-links" className="lg:col-span-4 space-y-6 scroll-mt-24">
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-4">
            <div className="pb-3 border-b border-[#E3E7E3]">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D] inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#24352F]" />
                <span>Publications &amp; Venues</span>
              </p>
              <h2 className="text-base font-medium text-[#28312D] mt-1">
                Where This Project Is Published
              </h2>
            </div>

            {project.publishedLinks.length === 0 ? (
              <p className="text-sm text-[#69736D] leading-relaxed">
                No external publications or repository links have been posted yet for this
                investigation.
              </p>
            ) : (
              <div className="divide-y divide-[#E3E7E3]">
                {project.publishedLinks.map((pub) => (
                  <div key={pub.id} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#69736D]">
                      <span className="font-medium text-[#24352F]">{pub.type}</span>
                      {pub.year && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{pub.year}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-medium text-[#28312D] leading-snug">
                      {pub.title}
                    </h3>
                    <p className="text-xs text-[#69736D] italic">{pub.venue}</p>
                    {pub.doi && (
                      <p className="text-[11px] font-mono tabular-nums text-[#8A928D]">
                        DOI: {pub.doi}
                      </p>
                    )}
                    <div className="pt-1">
                      <a
                        href={pub.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] hover:underline"
                      >
                        <span>Open published record</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {editable ? (
            <div className="bg-[#E9EEEA] border border-[#D4DDD6] rounded-[12px] p-6 space-y-3">
              <h3 className="text-sm font-medium text-[#28312D]">Manage in Research Portal</h3>
              <p className="text-xs text-[#69736D] leading-relaxed">
                Authorized {currentUser.systemGroup} users can edit project documentation, manage
                team assignments, and review join requests.
              </p>
              <Link
                to={`/portal/projects/${project.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] hover:underline"
              >
                <span>Open project workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : isMember ? (
            <div className="bg-[#E9EEEA] border border-[#D4DDD6] rounded-[12px] p-6 space-y-3">
              <h3 className="text-sm font-medium text-[#28312D]">Project Workspace</h3>
              <p className="text-xs text-[#69736D] leading-relaxed">
                You are assigned to this project. Open the portal workspace to inspect team tasks
                and published records.
              </p>
              <Link
                to={`/portal/projects/${project.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] hover:underline"
              >
                <span>Open project workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : pendingJoinRequest ? (
            <div className="bg-[#F6F7F5] border border-[#E3E7E3] rounded-[12px] p-6 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#24352F]">
                <Clock className="w-3.5 h-3.5" />
                <span>Join Request Pending</span>
              </div>
              <p className="text-xs text-[#69736D] leading-relaxed">
                Your request to join as{' '}
                <span className="font-medium text-[#28312D]">
                  {pendingJoinRequest.requestedRole}
                </span>{' '}
                (submitted{' '}
                <span className="font-mono tabular-nums">{pendingJoinRequest.submittedDate}</span>)
                is awaiting review by the project PI or Admin.
              </p>
              <Link
                to="/portal"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#24352F] hover:underline"
              >
                <span>Track in Research Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="bg-[#E9EEEA] border border-[#D4DDD6] rounded-[12px] p-6 space-y-3">
              <h3 className="text-sm font-medium text-[#28312D]">Join Research Project</h3>
              <p className="text-xs text-[#69736D] leading-relaxed">
                Signed in as{' '}
                <span className="font-medium text-[#28312D]">{currentUser.name}</span> (
                {currentUser.systemGroup} Group). Submit a join request to collaborate on this
                project.
              </p>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  setRequestedRole('Contributor');
                  setJoinMessage('');
                  setJoinModalOpen(true);
                }}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Request to Join Project</span>
              </Button>
            </div>
          )}
        </aside>
      </div>

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="pt-12 border-t border-[#E3E7E3]">
          <h2 className="text-2xl font-medium text-[#28312D] mb-6">Related Research Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedProjects.map((rel) => (
              <ProjectCard
                key={rel.id}
                project={rel}
                area={getResearchAreaById(rel.researchAreaId)}
                lead={getResearcherById(rel.researchLeadId)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Request to Join Modal */}
      <Modal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        title="Request to Join Project"
        subtitle={`${project.code} · ${project.title}`}
        maxWidthClass="max-w-lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!joinMessage.trim()) return;
            const res = submitJoinRequest({
              projectId: project.id,
              requestedRole,
              message: joinMessage.trim(),
            });
            setJoinModalOpen(false);
            if (res.ok) {
              showToast({
                variant: 'success',
                title: 'Join request submitted',
                description:
                  'Your request has been sent to the project PI and system Admin for review.',
              });
            } else {
              showToast({
                variant: 'error',
                title: 'Unable to submit request',
                description: res.error,
              });
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Requested Project Role
            </label>
            <select
              value={requestedRole}
              onChange={(e) => setRequestedRole(e.target.value as ProjectRoleType)}
              className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            >
              <option value="Contributor">Contributor</option>
              <option value="Advisor">Advisor</option>
              <option value="Research Lead">Research Lead</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#28312D] mb-1">
              Contribution Note &amp; Relevant Expertise
            </label>
            <textarea
              required
              rows={3}
              value={joinMessage}
              onChange={(e) => setJoinMessage(e.target.value)}
              placeholder="Briefly describe how you would like to contribute to this project..."
              className="w-full p-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setJoinModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Join Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
