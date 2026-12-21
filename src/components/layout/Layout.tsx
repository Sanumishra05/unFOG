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
    <div className="min-h-screen flex flex-col bg-[#0D0D0F] text-[#F5F5F0]">
      <ScrollProgressBar />

      {/* Top Status Bar (Matches Reference 1:1) */}
      <div className="bg-[#0A0A0C] text-[#D4D4D8] border-b border-[#27272E] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-wide">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 bg-[#4ADE80] rounded-[1px]" aria-hidden="true" />
            <span className="font-semibold text-[#F5F5F0]">TEAM BraKet // NO RECEIPT, NO FACT.</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[#D4D4D8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>PII MASKED · ZERO ACCOUNTS · OFFLINE READY</span>
          </div>
        </div>
      </div>

      {/* Main Sticky Dark Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0D0D0F]/95 backdrop-blur-xs border-b border-[#27272E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 py-1 group"
            aria-label="UnFOG Home"
          >
            <UnfogLogo size="sm" />
            <span className="hidden sm:inline-block font-mono text-[11px] font-semibold tracking-wider bg-[#141418] border border-[#52525B] rounded-[5px] px-2 py-0.5 text-[#E4E4E7] group-hover:border-[#FACC15] transition-colors">
              v1.0
            </span>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-mono text-[12px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-[4px] transition-all inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#FACC15] text-[#09090B] shadow-[3px_3px_0_#000000]'
                      : 'text-[#E4E4E7] hover:text-[#FACC15] hover:bg-[#18181E]'
                  }`
                }
              >
                {item.label}
                {item.to === '/drafts' && draftCount > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] rounded-[2px] bg-[#09090B] text-[#FACC15]">
                    {draftCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          {/* Right Yellow-Outlined CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-wider bg-[#0D0D0F] text-[#FACC15] hover:bg-[#FACC15] hover:text-[#09090B] px-4 py-2 border-2 border-[#FACC15] rounded-[3px] transition-colors"
            >
              Review Brief
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 bg-[#141418] text-[#FACC15] border-2 border-[#FACC15] rounded-[3px] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t border-[#27272E] bg-[#0D0D0F] px-4 py-4">
            <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 rounded-[4px] border flex items-center justify-between ${
                      isActive
                        ? 'bg-[#FACC15] text-[#09090B] border-[#FACC15]'
                        : 'bg-[#141418] text-[#F5F5F0] border-[#27272E]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/drafts' && draftCount > 0 ? (
                    <span className="bg-[#09090B] text-[#FACC15] px-2 py-0.5 text-xs">
                      {draftCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
              <Link
                to="/app"
                className="mt-1 font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 bg-[#FACC15] text-[#09090B] rounded-[4px] flex items-center justify-center gap-2"
              >
                Open Review Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Slim Single-Row Dark Footer (Zero Vertical Bloat) */}
      <footer className="bg-[#09090B] text-[#A1A1AA] border-t border-[#27272E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#F5F5F0] font-bold">UnFOG</span>
            <span>·</span>
            <span>Team BraKet (Ishan Narayan Shukla + Sanu Mishra)</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline text-[#FACC15]">NO RECEIPT, NO FACT.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {NAV_LINKS.slice(1).map((item) => (
              <Link key={item.to} to={item.to} className="hover:text-[#FACC15] transition-colors">
                {item.label}
              </Link>
            ))}
            <a
              href="https://github.com/Sanumishra05/unFOG"
              target="_blank"
              rel="noreferrer"
              className="text-[#FACC15] hover:underline"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
