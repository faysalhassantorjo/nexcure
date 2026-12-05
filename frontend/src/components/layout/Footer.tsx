import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/src/components/common/Logo';
import { Modal } from '@/src/components/common/Modal';

export function Footer() {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-white border-t border-[#E3E7E3] mt-20">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E3E7E3]">
          <div className="md:col-span-4 space-y-4">
            <Logo />
            <p className="text-sm text-[#28312D] font-medium">
              Intelligence for Health, Innovation for Life.
            </p>
            <p className="text-xs leading-relaxed text-[#69736D] max-w-xs">
              An independent multidisciplinary research institute advancing medical informatics,
              computational biology, biomedical imaging, and agricultural intelligence.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D]">
              Research
            </h3>
            <ul className="space-y-2 text-sm text-[#28312D]">
              <li>
                <Link to="/research" className="hover:text-[#24352F] transition-colors">
                  Research Domain
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#24352F] transition-colors">
                  Research Projects
                </Link>
              </li>
              <li>
                <Link to="/publications" className="hover:text-[#24352F] transition-colors">
                  Publications &amp; Outputs
                </Link>
              </li>
              <li>
                <Link to="/portal" className="hover:text-[#24352F] transition-colors">
                  Research Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D]">
              Organization
            </h3>
            <ul className="space-y-2 text-sm text-[#28312D]">
              <li>
                <Link to="/about" className="hover:text-[#24352F] transition-colors">
                  About the Lab
                </Link>
              </li>
              <li>
                <Link to="/researchers" className="hover:text-[#24352F] transition-colors">
                  Researchers
                </Link>
              </li>
              <li>
                <Link to="/organization" className="hover:text-[#24352F] transition-colors">
                  Governance &amp; Structure
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#24352F] transition-colors">
                  Collaborate
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#69736D]">
              Contact &amp; Inquiries
            </h3>
            <div className="text-sm text-[#69736D] space-y-1.5">
              <p className="text-[#28312D]">research@nexcure-lab.org</p>
              <p>Scientific Partnerships Office</p>
              <p>Nordic &amp; European Research Campus</p>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#24352F]">
              <Link to="/login" className="hover:underline">
                Sign In
              </Link>
              <span aria-hidden="true" className="text-[#8A928D]">·</span>
              <Link to="/register" className="hover:underline">
                Register
              </Link>
              <span aria-hidden="true" className="text-[#8A928D]">·</span>
              <Link to="/contact" className="hover:underline">
                Inquiry Desk
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#69736D]">
          <p>© {new Date().getFullYear()} NexCure Research Lab. Demonstration prototype with sample institutional records.</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[#28312D] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[#28312D] transition-colors"
            >
              Terms of Use
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy & Data Stewardship Policy' : 'Institutional Terms of Use'}
        subtitle="NexCure Research Lab — Prototype Notice"
      >
        <div className="space-y-3 text-sm text-[#69736D] leading-relaxed">
          {legalModal === 'privacy' ? (
            <>
              <p>
                NexCure Research Lab upholds strict clinical and scientific data stewardship. All
                demonstration forms in this frontend prototype run strictly in local browser
                session state and do not transmit personal information to external servers.
              </p>
              <p>
                Datasets referenced in sample project pages follow federated governance and
                controlled-access review standards.
              </p>
            </>
          ) : (
            <>
              <p>
                All project listings, organizational profiles, and sample publication records
                presented in this interface are fictional demonstration fixtures created for
                NexCure Research Lab prototype evaluation.
              </p>
              <p>
                Sample DOI strings and repository links are clearly marked as demonstration records
                and do not represent external peer-reviewed publications.
              </p>
            </>
          )}
        </div>
      </Modal>
    </footer>
  );
}
