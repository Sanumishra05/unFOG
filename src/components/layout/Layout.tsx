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
      <div className="bg-[#121215] text-[#FAF6EC] border-b-2 border-[#111111] py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-wide">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-[#5CE67D]" aria-hidden="true" />
            <span className="font-semibold">TEAM BRAKET // NO RECEIPT, NO FACT.</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[#D4D4D8]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFE14D]" />
            <span>PII MASKED IN BROWSER · ZERO ACCOUNTS · ZERO SERVER STORAGE</span>
          </div>
        </div>
      </div>

      {/* Compact, Balanced Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF6EC]/95 backdrop-blur-xs border-b-[2.5px] border-[#111111]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[62px] flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 py-1 group"
            aria-label="UnFOG Home"
          >
            <UnfogLogo size="sm" />
            <span className="hidden xl:inline-block font-mono text-[10px] font-bold tracking-wider bg-white border-[1.5px] border-[#111111] px-1.5 py-0.5 text-[#333333] group-hover:bg-[#FFE14D] transition-colors">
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
                      ? 'bg-[#FFE14D] border-[#111111] text-[#111111] shadow-[2.5px_2.5px_0_#111111]'
                      : 'border-transparent text-[#1A1A1A] hover:bg-white hover:border-[#111111]'
                  }`
                }
              >
                {item.label}
                {item.to === '/drafts' && draftCount > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] bg-[#111111] text-[#FFE14D]">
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
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11.5px] font-bold uppercase tracking-wider bg-[#111111] text-[#FFE14D] hover:bg-[#FFE14D] hover:text-[#111111] px-4 py-2 border-2 border-[#111111] shadow-[3px_3px_0_#111111] hover:shadow-[4px_4px_0_#111111] hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              Review Brief
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 bg-white border-2 border-[#111111] shadow-[2.5px_2.5px_0_#111111] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileOpen ? (
          <div className="lg:hidden border-t-[2.5px] border-[#111111] bg-[#FAF6EC] px-4 py-4">
            <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 border-2 flex items-center justify-between ${
                      isActive
                        ? 'bg-[#FFE14D] border-[#111111] shadow-[3px_3px_0_#111111]'
                        : 'bg-white border-[#111111]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/drafts' && draftCount > 0 ? (
                    <span className="bg-[#111111] text-[#FFE14D] px-2 py-0.5 text-xs">
                      {draftCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
              <Link
                to="/app"
                className="mt-1 font-mono text-sm font-bold uppercase tracking-wider px-4 py-3 bg-[#111111] text-[#FFE14D] border-2 border-[#111111] flex items-center justify-center gap-2"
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

      {/* Footer */}
      <footer className="mt-16 bg-[#121215] text-[#FAF6EC] border-t-[3px] border-[#111111]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#2B2B32]">
            <div className="md:col-span-5 space-y-4">
              <UnfogLogo size="md" />
              <p className="font-editorial italic text-2xl text-[#FFE14D]">
                foggy request in, clear brief out.
              </p>
              <p className="text-sm text-[#D4D4D8] max-w-md leading-relaxed">
                A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
                Hinglish phrasing, verifies every fact with deterministic code, and keeps every
                unknown marked &ldquo;To be confirmed&rdquo;.
              </p>
              <div className="inline-block font-mono text-xs bg-[#FFE14D] text-[#111111] font-bold px-3 py-1 border-2 border-[#111111]">
                TEAM BRAKET // &lt;messy request | clear brief&gt;
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFE14D]">
                // Product Routes
              </h3>
              <ul className="space-y-2 font-mono text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-[#E4E4E7] hover:text-[#FFE14D] underline-offset-4 hover:underline"
                    >
                      &gt; {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#5CE67D]">
                // Privacy &amp; Verification Guarantee
              </h3>
              <ul className="space-y-2 text-xs font-mono text-[#D4D4D8] leading-relaxed">
                <li>[✓] PII (emails, phones, UPI) masked in browser before any API call</li>
                <li>[✓] Zero user accounts, zero server-side storage — drafts stay in localStorage</li>
                <li>[✓] Offline-ready deterministic Rules Engine fallback if AI is offline</li>
                <li>[✓] Built for the BriefReady Challenge by Ishan Narayan Shukla &amp; Sanu Mishra</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-[#A1A1AA]">
            <span>© {new Date().getFullYear()} UnFOG · Team BraKet · NO RECEIPT, NO FACT.</span>
            <a
              href="https://github.com/Sanumishra05/unFOG"
              target="_blank"
              rel="noreferrer"
              className="text-[#FFE14D] hover:underline"
            >
              github.com/Sanumishra05/unFOG ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
