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
    <div className="min-h-screen flex flex-col bg-[#0B0B0B] text-[#FFFFFF]">
      <ScrollProgressBar />

      {/* 3. TOP STATUS BAR */}
      <div className="bg-[#0B0B0B] text-[#F5EBDD] border-b border-[#262626] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 bg-[#20E879]" aria-hidden="true" />
            <span className="font-bold text-[#FFFFFF]">TEAM BRaKeT</span>
            <span className="text-[#F5EBDD]/75">// NO RECEIPT, NO FACT.</span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 text-[#F5EBDD]/85">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFD900]" />
            <span>PII MASKED</span>
            <span className="text-[#525252]">·</span>
            <span>ZERO ACCOUNTS</span>
            <span className="text-[#525252]">·</span>
            <span>OFFLINE READY</span>
          </div>
        </div>
      </div>

      {/* 4. MAIN NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#0B0B0B]/95 backdrop-blur-xs border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
          {/* Left: UnFOG Logo + v1.0 Badge */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 py-1 group"
            aria-label="UnFOG Home"
          >
            <UnfogLogo size="sm" />
            <span className="hidden sm:inline-block font-mono text-[11px] font-semibold tracking-wider bg-[#171717] border border-[#525252] px-2 py-0.5 text-[#F5EBDD] group-hover:border-[#FFD900] transition-colors">
              v1.0
            </span>
          </Link>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-mono text-[12px] font-bold uppercase tracking-wider px-3.5 py-2 transition-all inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#FFD900] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[3px_3px_0_#000000]'
                      : 'text-[#FFFFFF] hover:text-[#FFD900] hover:bg-[#171717] border-2 border-transparent'
                  }`
                }
              >
                {item.label}
                {item.to === '/drafts' && draftCount > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] bg-[#0B0B0B] text-[#FFD900]">
                    {draftCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          {/* Right CTA: Black BG, Yellow Outline & Yellow Text */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-wider bg-[#0B0B0B] text-[#FFD900] hover:bg-[#FFD900] hover:text-[#0B0B0B] px-4 py-2 border-2 border-[#FFD900] transition-colors"
            >
              Review Brief
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 bg-[#171717] text-[#FFD900] border-2 border-[#FFD900] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t border-[#262626] bg-[#0B0B0B] px-4 py-4">
            <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 border-2 flex items-center justify-between ${
                      isActive
                        ? 'bg-[#FFD900] text-[#0B0B0B] border-[#0B0B0B]'
                        : 'bg-[#171717] text-[#FFFFFF] border-[#262626]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/drafts' && draftCount > 0 ? (
                    <span className="bg-[#0B0B0B] text-[#FFD900] px-2 py-0.5 text-xs">
                      {draftCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
              <Link
                to="/app"
                className="mt-1 font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 bg-[#FFD900] text-[#0B0B0B] border-2 border-[#0B0B0B] flex items-center justify-center gap-2"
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

      {/* Slim Single-Row Footer */}
      <footer className="bg-[#0B0B0B] text-[#F5EBDD]/70 border-t border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#FFFFFF] font-bold">UnFOG</span>
            <span>·</span>
            <span>Team BraKet (Ishan Narayan Shukla + Sanu Mishra)</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline text-[#FFD900]">NO RECEIPT, NO FACT.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {NAV_LINKS.slice(1).map((item) => (
              <Link key={item.to} to={item.to} className="hover:text-[#FFD900] transition-colors">
                {item.label}
              </Link>
            ))}
            <a
              href="https://github.com/Sanumishra05/unFOG"
              target="_blank"
              rel="noreferrer"
              className="text-[#FFD900] hover:underline"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
