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
    <div className="min-h-screen flex flex-col">
      <ScrollProgressBar />

      {/* Compact Top Principle & Privacy Bar */}
      <div className="bg-[#1C1B16] text-[#E0E5DA] border-b-2 border-[#1C1B16] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-wide">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-[#F6C8CC]" aria-hidden="true" />
            <span className="font-semibold">TEAM BRAKET // NO RECEIPT, NO FACT.</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[#E0E5DA]/85">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F6C8CC]" />
            <span>PII MASKED IN BROWSER · ZERO ACCOUNTS · ZERO SERVER STORAGE</span>
          </div>
        </div>
      </div>

      {/* Compact, Balanced Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-[#E0E5DA]/95 backdrop-blur-xs border-b-[2.5px] border-[#1C1B16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[62px] flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 py-1 group"
            aria-label="UnFOG Home"
          >
            <UnfogLogo size="sm" />
            <span className="hidden xl:inline-block font-mono text-[10px] font-bold tracking-wider bg-[#F5F7F2] border-[1.5px] border-[#1C1B16] px-1.5 py-0.5 text-[#3B382D] group-hover:bg-[#F6C8CC] transition-colors">
              v1.0
            </span>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-mono text-[11.5px] font-bold uppercase tracking-wider px-3 py-1.5 border-2 transition-all inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#F6C8CC] border-[#1C1B16] text-[#1C1B16] shadow-[2.5px_2.5px_0_#1C1B16]'
                      : 'border-transparent text-[#1C1B16] hover:bg-[#F5F7F2] hover:border-[#1C1B16]'
                  }`
                }
              >
                {item.label}
                {item.to === '/drafts' && draftCount > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] bg-[#807245] text-[#F5F7F2]">
                    {draftCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          {/* Right CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/app"
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11.5px] font-bold uppercase tracking-wider bg-[#807245] text-[#F5F7F2] hover:bg-[#1C1B16] hover:text-[#F6C8CC] px-4 py-2 border-2 border-[#1C1B16] shadow-[3px_3px_0_#1C1B16] hover:shadow-[4px_4px_0_#1C1B16] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              Review Brief
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 bg-[#F5F7F2] border-2 border-[#1C1B16] shadow-[2.5px_2.5px_0_#1C1B16] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t-[2.5px] border-[#1C1B16] bg-[#E0E5DA] px-4 py-4">
            <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 border-2 flex items-center justify-between ${
                      isActive
                        ? 'bg-[#F6C8CC] border-[#1C1B16] shadow-[3px_3px_0_#1C1B16]'
                        : 'bg-[#F5F7F2] border-[#1C1B16]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/drafts' && draftCount > 0 ? (
                    <span className="bg-[#807245] text-[#F5F7F2] px-2 py-0.5 text-xs">
                      {draftCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
              <Link
                to="/app"
                className="mt-1 font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 bg-[#807245] text-[#F5F7F2] border-2 border-[#1C1B16] flex items-center justify-center gap-2"
              >
                Open Review Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Compact Magazine Footer */}
      <footer className="bg-[#1C1B16] text-[#E0E5DA] border-t-[3px] border-[#1C1B16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#343228]">
            <div className="flex flex-wrap items-center gap-4">
              <UnfogLogo size="sm" />
              <span className="font-editorial italic text-xl text-[#F6C8CC]">
                foggy request in, clear brief out.
              </span>
            </div>

            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs" aria-label="Footer Navigation">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-[#E0E5DA] hover:text-[#F6C8CC] underline-offset-4 hover:underline"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] text-[#AF8D84]">
            <span>
              © {new Date().getFullYear()} UnFOG · Team BraKet (Ishan Narayan Shukla + Sanu Mishra) · NO RECEIPT, NO FACT.
            </span>
            <a
              href="https://github.com/Sanumishra05/unFOG"
              target="_blank"
              rel="noreferrer"
              className="text-[#F6C8CC] hover:underline"
            >
              github.com/Sanumishra05/unFOG ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
