import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useLabData } from '@/src/hooks/useLabData';
import { LAB_IMAGES } from '@/src/data/mock/images';
import { Button } from '@/src/components/common/Button';
import { SectionHeading } from '@/src/components/common/SectionHeading';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ResearchAreaCard } from '@/src/components/cards/ResearchAreaCard';
import { ProjectCard } from '@/src/components/cards/ProjectCard';
import { ResearcherCard } from '@/src/components/cards/ResearcherCard';
import { PublicationItem } from '@/src/components/cards/PublicationItem';

export function HomePage() {
  const {
    researchAreas,
    projects,
    researchers,
    publications,
    getResearchAreaById,
    getResearcherById,
  } = useLabData();

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const featuredResearchers = researchers.filter((r) => r.featured).slice(0, 4);
  const recentPublications = [...publications].sort((a, b) => b.year - a.year).slice(0, 4);

  const activeProjectsCount = projects.filter((p) => p.status === 'Ongoing').length;

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E3E7E3] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#69736D]">
                Multidisciplinary Research &amp; Innovation
              </p>
              <h1 className="text-[38px] sm:text-[48px] lg:text-[56px] font-medium tracking-[-0.025em] leading-[1.08] text-[#28312D]">
                Intelligence for Health, Innovation for Life.
              </h1>
              <p className="text-base sm:text-[17px] leading-[1.65] text-[#69736D] max-w-xl">
                NexCure Research Lab advances trustworthy artificial intelligence across clinical
                informatics, computational biology, quantitative biomedical imaging, and
                sustainable agricultural science.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button to="/research" variant="primary" size="lg">
                  <span>Explore Our Research</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button to="/projects" variant="secondary" size="lg">
                  <span>Discover Our Projects</span>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative">
                <div className="border border-[#E3E7E3] rounded-[14px] overflow-hidden bg-[#E9EEEA]">
                  <SmartImage
                    src={LAB_IMAGES.heroLab}
                    alt="Biomedical research scientist working with optical microscopy in natural daylight at NexCure Research Lab"
                    aspectClassName="aspect-[4/3]"
                    fallbackLabel="NexCure Biomedical Research Bench"
                  />
                </div>
                <div className="hidden sm:block absolute -bottom-5 -left-5 w-44 md:w-52 bg-white p-1.5 border border-[#E3E7E3] rounded-[12px] shadow-sm">
                  <SmartImage
                    src={LAB_IMAGES.bioinformaticsMicroscopy}
                    alt="Optical microscopy plate of cellular tissue cross-section"
                    aspectClassName="aspect-[4/3]"
                    className="rounded-[8px]"
                    fallbackLabel="Cellular Microscopy"
                  />
                  <p className="px-1.5 pt-1.5 pb-0.5 text-[11px] text-[#69736D]">
                    Plate 03 · Cellular Histology
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Restrained Institutional Metrics Bar */}
          <div className="mt-16 pt-8 border-t border-[#E3E7E3] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="text-3xl font-medium tracking-tight text-[#24352F] tabular-nums">
                {activeProjectsCount}
              </p>
              <p className="text-xs text-[#69736D] mt-1">Active Research Projects</p>
            </div>
            <div>
              <p className="text-3xl font-medium tracking-tight text-[#24352F] tabular-nums">
                {researchers.length}
              </p>
              <p className="text-xs text-[#69736D] mt-1">Researchers &amp; Scientific Advisors</p>
            </div>
            <div>
              <p className="text-3xl font-medium tracking-tight text-[#24352F] tabular-nums">
                {researchAreas.length}
              </p>
              <p className="text-xs text-[#69736D] mt-1">Interdisciplinary Research Domains</p>
            </div>
            <div>
              <p className="text-3xl font-medium tracking-tight text-[#24352F] tabular-nums">
                {publications.length}
              </p>
              <p className="text-xs text-[#69736D] mt-1">Sample Publications &amp; Datasets</p>
            </div>
          </div>
        </div>
      </section>

      {/* Research Domain Section */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18">
        <SectionHeading
          title="Research Domain"
          actionLabel="All research domains"
          actionTo="/research"
        />

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {researchAreas.map((area) => (
            <ResearchAreaCard key={area.id} area={area} layout="compact" />
          ))}
        </div>
      </section>

      {/* Featured Research Projects */}
      <section className="bg-white border-y border-[#E3E7E3]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18">
          <SectionHeading
            title="Featured Projects"
            actionLabel="Browse all projects"
            actionTo="/projects"
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                area={getResearchAreaById(project.researchAreaId)}
                lead={getResearcherById(project.researchLeadId)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Research Community */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18">
        <SectionHeading
          title="Our Researchers"
          actionLabel="Full directory"
          actionTo="/researchers"
        />
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredResearchers.map((researcher) => (
            <ResearcherCard
              key={researcher.id}
              researcher={researcher}
              division={getResearchAreaById(researcher.divisionAreaId)}
            />
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Link
            to="/organization"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#69736D] hover:text-[#24352F] transition-colors"
          >
            <span>Explore organizational governance &amp; leadership structure</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Recent Publications */}
      <section className="bg-white border-y border-[#E3E7E3]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18">
          <SectionHeading
            title="Recent Publications"
            actionLabel="All publications"
            actionTo="/publications"
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {recentPublications.map((pub) => (
              <PublicationItem
                key={pub.id}
                publication={pub}
                authors={pub.authorIds
                  .map((id) => getResearcherById(id))
                  .filter((r): r is NonNullable<typeof r> => Boolean(r))}
                area={getResearchAreaById(pub.researchAreaId)}
                showAbstractToggle={false}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Collaboration CTA */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-18 pb-4">
        <div className="bg-[#24352F] text-white rounded-[14px] px-8 py-12 md:px-14 md:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#B7C4BB]">
              Academic &amp; Clinical Partnerships
            </p>
            <h2 className="text-[28px] md:text-[34px] font-medium tracking-[-0.02em] leading-tight">
              Collaborate with NexCure
            </h2>
            <p className="text-sm sm:text-base text-[#D7E0DA] leading-relaxed">
              We partner with university departments, clinical informatics teams, agricultural
              institutes, and open scientific consortia on joint grants, data benchmarks, and
              visiting fellowships.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-white text-[#24352F] text-sm font-medium hover:bg-[#E9EEEA] transition-colors whitespace-nowrap"
            >
              <span>Contact the Lab</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] border border-[#465C54] text-white text-sm font-medium hover:bg-[#2F443C] transition-colors whitespace-nowrap"
            >
              <span>Research Philosophy</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
