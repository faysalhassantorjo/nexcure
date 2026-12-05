import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/src/components/common/Logo';
import { Button } from '@/src/components/common/Button';
import { useLabData } from '@/src/hooks/useLabData';

const NAV_LINKS = [
  { label: 'Research', to: '/research' },
  { label: 'Projects', to: '/projects' },
  { label: 'Researchers', to: '/researchers' },
  { label: 'Publications', to: '/publications' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { isAuthenticated } = useLabData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 bg-[#F6F7F5]/95 backdrop-blur-sm border-b border-[#E3E7E3]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-8">
        <Logo compact />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#24352F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-[1px] after:h-[1.5px] after:bg-[#24352F]'
                    : 'text-[#69736D] hover:text-[#28312D]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block">
            {isAuthenticated ? (
              <Button to="/portal" variant="secondary" size="sm">
                <span>Research Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#69736D]" />
              </Button>
            ) : (
              <Button to="/login" variant="primary" size="sm">
                <span>Sign In</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[8px] border border-[#E3E7E3] bg-white text-[#28312D] hover:bg-[#F0F2EF] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E3E7E3] bg-white">
          <nav aria-label="Mobile navigation" className="max-w-[1280px] mx-auto px-5 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-[8px] text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9EEEA] text-[#24352F]'
                      : 'text-[#28312D] hover:bg-[#F6F7F5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/organization"
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-[8px] text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E9EEEA] text-[#24352F]'
                    : 'text-[#69736D] hover:bg-[#F6F7F5]'
                }`
              }
            >
              Organization
            </NavLink>
            <div className="pt-3 mt-2 border-t border-[#E3E7E3] space-y-2">
              {isAuthenticated ? (
                <Button to="/portal" variant="primary" size="md" className="w-full">
                  <span>Open Research Portal</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              ) : (
                <>
                  <Button to="/login" variant="primary" size="md" className="w-full">
                    <span>Sign In</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                  <Button to="/register" variant="secondary" size="md" className="w-full">
                    <span>Create Account</span>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
