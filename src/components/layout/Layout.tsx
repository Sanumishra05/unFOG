import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import { loadDrafts } from '@/engine/storage';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/app', label: 'Review Studio' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/benchmarks', label: '30-Test Bench' },
  { to: '/drafts', label: 'Drafts' },
  { to: '/about', label: 'About' },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [draftCount, setDraftCount] = useState(0);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMobileOpen(false);
    setDraftCount(loadDrafts().length);
  }, [location.pathname]);

  useEffect(() => {
    const sync = () => setDraftCount(loadDrafts().length);
    window.addEventListener('unfog-drafts-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('unfog-drafts-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#0E0E10] text-[#FFFFFF] ${
        isHome ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      {!isHome ? <ScrollProgressBar /> : null}

      {/* TOP STATUS BAR — Exact 1:1 Reference Match */}
      <div className="bg-[#0E0E10] text-[#D4D4D8] border-b border-[#38383E] h-[34px] px-4 sm:px-7 flex items-center shrink-0">
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-2 font-mono text-[11.5px] tracking-[0.04em]">
          <div className="flex items-center gap-3">
            <span
              className="inline-block w-3 h-3 rounded-[2px] bg-[#2ECC71]"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#ECECEF]">TEAM ⟨Bra|Ket⟩</span>
            <span className="text-[#B8B8C0]">// NO RECEIPT, NO FACT.</span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 text-[#D4D4D8] uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E5B842]" />
            <span>PII MASKED</span>
            <span className="text-[#71717A]">·</span>
            <span>ZERO ACCOUNTS</span>
            <span className="text-[#71717A]">·</span>
            <span>OFFLINE READY</span>
          </div>
        </div>
      </div>

      {/* MAIN NAVIGATION — Exact 1:1 Reference Match */}
      <header className="sticky top-0 z-40 bg-[#0E0E10] border-b border-[#38383E] shrink-0">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-7 h-[60px] flex items-center justify-between gap-4">
          {/* Left: UnFOG Logo + Pill v1.0 Badge */}
          <Link
            to="/"
            className="flex items-center gap-3.5 shrink-0 py-1 group"
            aria-label="UnFOG Home"
          >
            <UnfogLogo size="sm" />
            <span className="hidden sm:inline-block font-mono text-[11.5px] font-medium tracking-wide bg-transparent border border-[#8E8E98] rounded-full px-3 py-0.5 text-[#ECECEF] group-hover:border-[#FFD400] transition-colors">
              v1.0
            </span>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-5" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-cinema font-bold text-[15.5px] uppercase tracking-[0.04em] px-4 py-1.5 rounded-[5px] transition-colors inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#FFD400] text-[#0B0B0B]'
                      : 'text-[#ECECEF] hover:text-[#FFD400]'
                  }`
                }
              >
                {item.label}
                {item.to === '/drafts' && draftCount > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[17px] h-[17px] px-1 font-mono text-[10px] rounded-[3px] bg-[#FFD400] text-[#0B0B0B]">
                    {draftCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          {/* Right CTA: Black BG, Thin Yellow Outline & Yellow Text */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center gap-2 font-cinema font-bold text-[15px] uppercase tracking-[0.06em] bg-[#0E0E10] text-[#FFD400] hover:bg-[#FFD400] hover:text-[#0B0B0B] px-5 py-1.5 border-[1.5px] border-[#FFD400] rounded-[3px] transition-colors"
            >
              REVIEW BRIEF
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 bg-[#171717] text-[#FFD400] border border-[#FFD400] rounded-[4px] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t border-[#38383E] bg-[#0E0E10] px-4 py-4">
            <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 rounded-[4px] border flex items-center justify-between ${
                      isActive
                        ? 'bg-[#FFD400] text-[#0B0B0B] border-[#FFD400]'
                        : 'bg-[#171717] text-[#FFFFFF] border-[#2C2C30]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/drafts' && draftCount > 0 ? (
                    <span className="bg-[#0B0B0B] text-[#FFD400] px-2 py-0.5 text-xs">
                      {draftCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
              <Link
                to="/app"
                className="mt-1 font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 bg-[#FFD400] text-[#0B0B0B] rounded-[4px] flex items-center justify-center gap-2"
              >
                OPEN REVIEW STUDIO
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      {/* Persistent Backdrop Layer Underneath Route Transitions (Eliminates Black Flash Between Pages) */}
      <div
        className="fixed inset-0 top-[94px] bg-cover bg-center bg-no-repeat pointer-events-none select-none z-0"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col min-h-0">{children}</main>

      {/* Slim Footer ONLY on Secondary Pages so Homepage Stays a Pure 100vh Poster Cover */}
      {!isHome ? (
        <footer className="relative z-10 bg-[#0B0B0B] text-[#A1A1AA] border-t border-[#262626] shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[#FFFFFF] font-bold">UnFOG</span>
              <span>·</span>
              <span>Team ⟨Bra|Ket⟩ (Ishan Narayan Shukla + Sanu Mishra)</span>
              <span className="hidden md:inline">·</span>
              <span className="hidden md:inline text-[#FFD400]">NO RECEIPT, NO FACT.</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {NAV_LINKS.map((item) => (
                <Link key={item.to} to={item.to} className="hover:text-[#FFD400] transition-colors">
                  {item.label}
                </Link>
              ))}
              <a
                href="https://github.com/Sanumishra05/unFOG"
                target="_blank"
                rel="noreferrer"
                className="text-[#FFD400] hover:underline"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
