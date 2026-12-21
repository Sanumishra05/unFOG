import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { RoutePageSkeleton } from '@/components/ui/BrutalSkeleton';
import { TerminalWindow } from '@/components/ui/TerminalWindow';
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
    <div className="max-w-2xl mx-auto px-4 py-20">
      <TerminalWindow title="braket@unfog ~ 404" tone="yellow" bodyClassName="p-8 space-y-4">
        <div className="font-mono text-xs font-bold uppercase bg-[#09090B] text-[#FACC15] inline-block px-2.5 py-1">
          ERROR 404 // NO RECEIPT FOR THIS ROUTE
        </div>
        <h1 className="font-cinema italic font-black text-4xl">Page not found.</h1>
        <p className="text-sm sm:text-base font-medium">
          We refuse to invent a page that does not exist. Jump back to the Review Studio or Home.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/app">
            <BrutalButton variant="black" size="md">
              Open Review Studio
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
          </Link>
          <Link to="/">
            <BrutalButton variant="white" size="md">
              Back Home
            </BrutalButton>
          </Link>
        </div>
      </TerminalWindow>
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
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
