import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LAB_IMAGES } from '@/src/data/mock/images';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { SmartImage } from '@/src/components/common/SmartImage';
import { Button } from '@/src/components/common/Button';

export function AboutPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About' }]} />

      {/* Editorial Lead */}
      <header className="mt-6 pb-12 border-b border-[#E3E7E3] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#69736D]">
            Institutional Profile
          </p>
          <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
            Rigorous computation in service of living systems.
          </h1>
          <p className="text-base text-[#69736D] leading-relaxed">
            NexCure Research Lab is an independent scientific research organization established to
            bridge statistical machine learning with biomedical science, clinical healthcare
            delivery, and sustainable agriculture.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button to="/organization" variant="primary">
              <span>Leadership &amp; Governance</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button to="/contact" variant="secondary">
              <span>Partner with us</span>
            </Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="border border-[#E3E7E3] rounded-[12px] overflow-hidden bg-white">
            <SmartImage
              src={LAB_IMAGES.healthcareSystems}
              alt="NexCure Research Lab architectural corridor and courtyard"
              aspectClassName="aspect-[16/9]"
              fallbackLabel="NexCure Research Campus"
            />
          </div>
        </div>
      </header>

      {/* Mission & Vision */}
      <section className="py-14 border-b border-[#E3E7E3] grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D]">
            Our Mission
          </p>
          <h2 className="text-2xl font-medium text-[#28312D]">
            Advance interpretable, verifiable scientific intelligence.
          </h2>
          <p className="text-[15px] text-[#69736D] leading-[1.7]">
            We design computational models, open benchmarks, and experimental workflows that remain
            transparent under real-world clinical, biological, and environmental variability—never
            trading empirical rigor for superficial accuracy claims.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D]">
            Our Vision
          </p>
          <h2 className="text-2xl font-medium text-[#28312D]">
            Connect laboratories, clinics, and agricultural ecosystems.
          </h2>
          <p className="text-[15px] text-[#69736D] leading-[1.7]">
            Human health and ecological resilience are deeply coupled. By sharing mathematical
            foundations across medical informatics, cellular biology, and precision agronomy, we
            accelerate durable scientific discovery.
          </p>
        </div>
      </section>

      {/* Philosophy, Interdisciplinarity, Integrity */}
      <section className="py-14 border-b border-[#E3E7E3]">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl md:text-3xl font-medium text-[#28312D]">
            Research Philosophy &amp; Scientific Integrity
          </h2>
          <p className="mt-3 text-[15px] text-[#69736D] leading-relaxed">
            Every program at NexCure operates under shared methodological commitments designed for
            reproducibility and long-term institutional trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-2.5">
            <p className="text-xs font-mono text-[#8A928D]">01</p>
            <h3 className="text-lg font-medium text-[#28312D]">Interdisciplinary Co-Design</h3>
            <p className="text-sm text-[#69736D] leading-relaxed">
              Statisticians and machine learning scientists co-lead investigations alongside
              molecular biologists, clinicians, and agronomists from hypothesis formulation through
              prospective validation.
            </p>
          </div>
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-2.5">
            <p className="text-xs font-mono text-[#8A928D]">02</p>
            <h3 className="text-lg font-medium text-[#28312D]">Scientific Integrity &amp; Auditing</h3>
            <p className="text-sm text-[#69736D] leading-relaxed">
              Pre-registered evaluation protocols, explicit uncertainty reporting, and subgroup
              fairness audits accompany our clinical and biological benchmarks prior to release.
            </p>
          </div>
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-2.5">
            <p className="text-xs font-mono text-[#8A928D]">03</p>
            <h3 className="text-lg font-medium text-[#28312D]">Open Collaborative Standards</h3>
            <p className="text-sm text-[#69736D] leading-relaxed">
              We publish reproducible calibration scripts, standardized data schemas, and
              privacy-preserving federated frameworks for international partner institutions.
            </p>
          </div>
        </div>
      </section>

      {/* Research Infrastructure */}
      <section className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <div className="border border-[#E3E7E3] rounded-[12px] overflow-hidden bg-white">
            <SmartImage
              src={LAB_IMAGES.biomedicalVision}
              alt="Optical calibration equipment and specimen slides"
              aspectClassName="aspect-[4/3]"
              fallbackLabel="Optical Calibration Bench"
            />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#69736D]">
            Research Capabilities
          </p>
          <h2 className="text-2xl md:text-3xl font-medium text-[#28312D]">
            Shared Experimental &amp; Computational Infrastructure
          </h2>
          <p className="text-[15px] text-[#69736D] leading-relaxed">
            Our divisions share calibrated optical microscopy benches, controlled agricultural
            phenotyping greenhouses, and isolated federated compute nodes configured for
            governed health-record modeling.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="border-t border-[#E3E7E3] pt-3">
              <p className="text-sm font-medium text-[#28312D]">Optical &amp; Pathology Bench</p>
              <p className="text-xs text-[#69736D] mt-1">
                Multi-focus brightfield acquisition and scanner harmonization phantoms.
              </p>
            </div>
            <div className="border-t border-[#E3E7E3] pt-3">
              <p className="text-sm font-medium text-[#28312D]">Controlled Phenotyping Greenhouse</p>
              <p className="text-xs text-[#69736D] mt-1">
                Synchronized multispectral imaging and root-zone dielectric telemetry arrays.
              </p>
            </div>
          </div>
          <div className="pt-2">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#24352F] hover:underline"
            >
              <span>Inspect projects utilizing these facilities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
