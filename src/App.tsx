import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { RoutePageSkeleton } from '@/components/ui/BrutalSkeleton';
import { LandingPage } from '@/pages/LandingPage';

// Code-split secondary routes with crisp Neo-Brutalist Suspense Skeletons
const ReviewStudioPage = lazy(() =>
  import('@/pages/ReviewStudioPage').then((m) => ({ default: m.ReviewStudioPage }))
);
const HowItWorksPage = lazy(() =>
  import('@/pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const BenchmarksPage = lazy(() =>
  import('@/pages/BenchmarksPage').then((m) => ({ default: m.BenchmarksPage }))
);
const DraftsPage = lazy(() =>
  import('@/pages/DraftsPage').then((m) => ({ default: m.DraftsPage }))
);
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'UnFOG — Foggy Request In, Clear Brief Out',
    description:
      'A project-brief reviewer that quotes the client verbatim, flags foggy English & Hinglish phrasing, verifies every fact with code, and keeps every unknown marked "To be confirmed".',
  },
  '/app': {
    title: 'Review Studio — UnFOG',
    description:
      'Paste a messy client message from WhatsApp, DM, or email to verify receipts, check Go/Hold readiness, export A/B/C questions, and run the v1-to-v2 Reply Loop.',
  },
  '/how-it-works': {
    title: 'How It Works & Receipt Verifier — UnFOG',
    description:
      'Inspect UnFOG’s 4-stage pipeline, test the deterministic Receipt Verifier live in a sandbox, and search the English + Hinglish vague-word lexicon.',
  },
  '/benchmarks': {
    title: '30-Request Reliability Bench — UnFOG',
    description:
      'Run UnFOG’s 30-request Vitest reliability corpus live in your browser to verify 0 unsupported Confirmed items, Hinglish detection, and PII redaction.',
  },
  '/drafts': {
    title: 'Local Drafts Vault — UnFOG',
    description:
      'Manage your browser-local UnFOG brief drafts privately in localStorage with zero accounts and zero server-side storage.',
  },
  '/about': {
    title: 'About Team BraKet — UnFOG',
    description:
      'Meet Team BraKet (Ishan Narayan Shukla & Sanu Mishra), inspect UnFOG’s scope boundaries, privacy architecture, and product roadmap.',
  },
};

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const meta = ROUTE_META[pathname] ?? ROUTE_META['/'];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${pathname}`;
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <section className="relative flex-1 min-h-[calc(100vh-94px)] bg-[#0E0E10] overflow-hidden flex flex-col justify-between">
      {/* SUPPLIED BACKGROUND IMAGE (Moon + Alpine Mountains + Yellow Diagonal Beam) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none select-none z-0"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-7 pt-4 pb-4 flex-1 flex flex-col justify-between gap-4">
        {/* MAIN 404 STAGE WITH 4 VIEWFINDER CORNER BRACKETS */}
        <div className="relative flex-1 flex items-center justify-center px-3 sm:px-6 py-4">
          {/* Top-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Over Yellow Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />
          {/* Bottom-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 left-0 w-6 h-6 border-b-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Bottom-Right White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 right-0 w-6 h-6 border-b-2 border-r-2 border-[#ECECEC]"
            aria-hidden="true"
          />

          {/* CENTERED BLUSH-PINK 404 TERMINAL MODAL */}
          <div className="max-w-[820px] w-full bg-[#F7C7CE] text-[#0B0B0B] border-[3px] border-[#ECE7DC] ring-2 ring-[#0B0B0B] rounded-[12px] shadow-[12px_12px_0_#0B0B0B] overflow-hidden">
            {/* Dark Terminal Header */}
            <div className="bg-[#161619] px-5 py-3 border-b-[2.5px] border-[#0B0B0B] flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#E45865]" />
              <span className="w-3 h-3 rounded-full bg-[#F2C94C]" />
              <span className="w-3 h-3 rounded-full bg-[#38D97A]" />
              <span className="font-mono text-[13px] text-[#ECECEF] ml-2">
                braket@unfog:~ 404
              </span>
            </div>

            {/* Modal Content */}
            <div className="p-6 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left Copy & CTAs */}
              <div className="md:col-span-8 space-y-4">
                <div className="inline-block bg-[#141416] px-3.5 py-1.5 rounded-[3px] font-mono text-xs sm:text-[13px] font-bold uppercase tracking-wider">
                  <span className="text-[#FFD400]">ERROR 404</span>{' '}
                  <span className="text-[#ECECEF]">// NO RECEIPT FOR THIS ROUTE</span>
                </div>

                <div>
                  <div className="relative inline-block">
                    <h1 className="relative z-10 font-banner italic font-black text-[2.4rem] sm:text-[3.25rem] leading-[1.02] tracking-[-0.02em] text-[#0B0B0B]">
                      Page not found.
                    </h1>
                    <span
                      className="block h-3 bg-[#FFD400] -mt-2.5 w-full"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <p className="font-sans text-[14.5px] sm:text-[15.5px] text-[#18181B] font-medium leading-[1.48] max-w-[440px]">
                  We refuse to invent a page that does not exist. Jump back to the Review Studio or
                  Home.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/app"
                    className="inline-flex items-center justify-center gap-2.5 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-cinema font-bold text-[16.5px] uppercase tracking-[0.04em] px-6 py-3 rounded-[6px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                  >
                    <span>OPEN REVIEW STUDIO</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>

                  <Link
                    to="/"
                    className="inline-flex items-center justify-center bg-[#F3EDE2] hover:bg-[#FFFFFF] text-[#0B0B0B] font-cinema font-bold text-[16.5px] uppercase tracking-[0.04em] px-6 py-3 rounded-[6px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                  >
                    BACK HOME
                  </Link>
                </div>
              </div>

              {/* Right Distressed 404 Rubber Stamp + Diagonal Hazard Bars */}
              <div
                className="md:col-span-4 flex flex-col items-center justify-center select-none"
                aria-hidden="true"
              >
                <div className="-rotate-[6deg] flex flex-col items-center">
                  <div className="border-[4px] border-[#18181B] rounded-[12px] px-5 py-2 bg-[#F7C7CE]/60 shadow-[2px_2px_0_rgba(0,0,0,0.18)] relative overflow-hidden">
                    <span className="font-un block -skew-x-[8deg] text-[4.4rem] sm:text-[5.2rem] leading-[0.88] tracking-[0.02em] text-[#18181B] opacity-90">
                      404
                    </span>
                  </div>

                  {/* 6 Diagonal Hazard Stripes Below Stamp */}
                  <div className="flex items-center gap-2.5 mt-3">
                    {[0, 1, 2, 3, 4, 5].map((bar) => (
                      <span
                        key={bar}
                        className="inline-block w-3 h-7 bg-[#18181B] -skew-x-[28deg] rounded-[1px]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM CREAM SIGNATURE BAR */}
        <div className="mx-3 sm:mx-6 bg-[#F3EDE2] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[4px] shadow-[5px_5px_0_#0B0B0B] px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 font-mono text-[11.5px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">UnFOG</span>
            <span>&middot;</span>
            <span>Team ⟨Bra|Ket⟩ (Ishan Narayan Shukla &amp; Sanu Mishra)</span>
          </div>

          <span className="hidden xl:inline-block w-[1.5px] h-5 bg-[#0B0B0B]/35" aria-hidden="true" />

          <span className="bg-[#FFD400] text-[#0B0B0B] font-bold px-3 py-0.5 rounded-[3px] border-[1.5px] border-[#0B0B0B]">
            NO RECEIPT, NO FACT.
          </span>

          <span className="hidden xl:inline-block w-[1.5px] h-5 bg-[#0B0B0B]/35" aria-hidden="true" />

          <div className="flex flex-wrap items-center gap-3.5 font-semibold">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <Link to="/app" className="hover:underline">
              Review Studio
            </Link>
            <Link to="/how-it-works" className="hover:underline">
              How It Works
            </Link>
            <Link to="/benchmarks" className="hover:underline">
              30-Test Bench
            </Link>
            <Link to="/drafts" className="hover:underline">
              Drafts
            </Link>
            <Link to="/about" className="hover:underline">
              About
            </Link>
            <a
              href="https://github.com/Sanumishra05/unFOG"
              target="_blank"
              rel="noreferrer"
              className="bg-[#FFD400] text-[#0B0B0B] font-bold px-2.5 py-0.5 rounded-[3px] border-[1.5px] border-[#0B0B0B] hover:bg-[#FFE033]"
            >
              GitHub &#8599;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="flex-1 flex flex-col min-h-0 will-change-[opacity,transform]"
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -3 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <Suspense fallback={<RoutePageSkeleton />}>
          <Routes location={location}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<ReviewStudioPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/benchmarks" element={<BenchmarksPage />} />
            <Route path="/drafts" element={<DraftsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <RouteEffects />
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </BrowserRouter>
  );
}

export default App;
