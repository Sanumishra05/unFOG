import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  Languages,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { SAMPLE_PRESETS } from '@/engine/samples';
import { CATEGORY_META } from '@/engine/types';
import { GateBadge, LabelBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SkeletonBlock } from '@/components/ui/BrutalSkeleton';
import { MarqueeTape } from '@/components/ui/MarqueeTape';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

const ANATOMY_QUESTIONS = [
  { num: '01', text: 'Pages: how many, which ones?' },
  { num: '02', text: 'Features: forms, shop, login?' },
  { num: '03', text: 'Content: who writes and supplies it?' },
  { num: '04', text: '"Modern": what does it look like?' },
  { num: '05', text: '"Quickly": by which calendar date?' },
  { num: '06', text: '"Done": who signs it off?' },
  { num: '07', text: 'Budget and number of revisions?' },
  { num: '08', text: 'Domain, hosting, and launch owner?' },
];

const PERSONAS = [
  {
    idx: '01',
    title: '> FREELANCERS (PRIMARY)',
    tone: 'blue' as const,
    who: 'Web, app, design and content freelancers working solo.',
    quote: '"bhai ek modern website bana do, jaldi chahiye"',
    pain: 'Start building, then learn the client meant something else.',
    need: 'Scope made clear before quoting.',
  },
  {
    idx: '02',
    title: '> SMALL TEAMS',
    tone: 'green' as const,
    who: '2 to 10 person studios where intake is not the person who builds it.',
    quote: '"client wants a simple app, ASAP"',
    pain: 'Details live in one head and get lost in the hand-off.',
    need: 'One shared brief, fewer clarification calls.',
  },
  {
    idx: '03',
    title: '> CLIENTS',
    tone: 'pink' as const,
    who: 'Shop owners, startups and students. Not technical.',
    quote: '"just make it look premium"',
    pain: 'They do not know what to specify, so they leave it out.',
    need: 'Simple A/B/C questions answerable in one message.',
  },
  {
    idx: '04',
    title: '> STUDENT DEVS',
    tone: 'orange' as const,
    who: 'First-time builders and interns who say yes too fast.',
    quote: '"sure sir, will do it by tomorrow"',
    pain: 'Gaps show up halfway, after a date was promised.',
    need: 'A checklist of what to ask before saying yes.',
  },
];

const WORKFLOW_STEPS = [
  {
    path: '~/1_paste.md',
    num: '01',
    name: 'PASTE',
    tone: 'yellow' as const,
    desc: 'One request as received: WhatsApp, DM, or email. Nothing else needed.',
    cmd: '$ unfog ingest --channel whatsapp',
    out: 'Loaded raw client message. Zero intake forms required.',
  },
  {
    path: '~/2_scan.md',
    num: '02',
    name: 'SCAN',
    tone: 'blue' as const,
    desc: 'In your browser: mask emails, phones & UPI; spot dates, budgets and EN + Hinglish fog words.',
    cmd: '$ unfog scan --mask-pii --lexicon en,hinglish',
    out: 'PII masked locally -> [PHONE_1], [EMAIL_1]. Flagged foggy phrasing.',
  },
  {
    path: '~/3_extract.md',
    num: '03',
    name: 'EXTRACT',
    tone: 'pink' as const,
    desc: 'Strict Zod-validated JSON (hosted LLM adapter or offline rules): label, category, exact quote.',
    cmd: '$ unfog extract --temperature 0 --strict-zod',
    out: 'Extracted candidate items with exact verbatim source quotes.',
  },
  {
    path: '~/4_verify.md',
    num: '04',
    name: 'VERIFY',
    tone: 'orange' as const,
    desc: 'Receipt Verifier checks every quote exists in the original. No receipt means demoted.',
    cmd: '$ unfog verify --no-receipt-no-fact',
    out: 'Quotes verified verbatim. 0 unsupported Confirmed items.',
  },
  {
    path: '~/5_review.md',
    num: '05',
    name: 'REVIEW',
    tone: 'green' as const,
    desc: 'Original on the left with color highlights, cards on the right, Go / Hold gate on top.',
    cmd: '$ unfog gate --check-blockers',
    out: 'GATE: HOLD until blocking client decisions receive a receipt.',
  },
  {
    path: '~/6_edit.md',
    num: '06',
    name: 'EDIT',
    tone: 'violet' as const,
    desc: 'Brief and checklist compiled from verified items only. Gaps stay "To be confirmed".',
    cmd: '$ unfog compile --templates-only --no-ai-prose',
    out: 'Compiled Brief v1 + Deliverables Checklist ready to edit or copy.',
  },
  {
    path: '~/7_send.md',
    num: '07',
    name: 'SEND',
    tone: 'yellow' as const,
    desc: 'Copy one-tap A/B/C questions for WhatsApp, Email, or Markdown. Paste reply back for v2.',
    cmd: '$ unfog pack --format whatsapp --reply-loop v2',
    out: 'Exported prioritised A/B/C questions ready for a single client reply.',
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function LandingPage() {
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);
  const [heroScanning, setHeroScanning] = useState(false);
  const [compareMode, setCompareMode] = useState<'generic' | 'unfog'>('unfog');
  const [activeStepIdx, setActiveStepIdx] = useState(3);

  const heroPreset = SAMPLE_PRESETS[heroPresetIdx];
  const activeStep = WORKFLOW_STEPS[activeStepIdx];

  const livePreview = useMemo(
    () => reviewBriefDeterministic(heroPreset.text, { pack: heroPreset.pack }),
    [heroPreset]
  );

  const handleSwitchHeroPreset = (idx: number) => {
    if (idx === heroPresetIdx) return;
    setHeroScanning(true);
    setHeroPresetIdx(idx);
    window.setTimeout(() => setHeroScanning(false), 220);
  };

  const confirmedPreview = livePreview.items.filter((i) => i.label === 'CONFIRMED');
  const unclearPreview = livePreview.items.filter((i) => i.label === 'UNCLEAR');
  const missingPreview = livePreview.items.filter((i) => i.label === 'MISSING');

  // Clean category tags for missing items (no trailing punctuation artifacts)
  const missingCategoryTags = useMemo(() => {
    const seen = new Set<string>();
    const tags: string[] = [];
    for (const item of missingPreview) {
      const label = CATEGORY_META[item.category].shortLabel.toLowerCase();
      if (!seen.has(label)) {
        seen.add(label);
        tags.push(label);
      }
    }
    return tags;
  }, [missingPreview]);

  return (
    <div className="overflow-x-clip">
      {/* ================================================================ */}
      {/* 1. EDITORIAL HERO COMPOSITION                                    */}
      {/* ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-7 sm:pt-10 pb-12 sm:pb-16">
        {/* Restrained Architectural Registration Rule */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-8 border-b-2 border-[#111111] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#333333]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-[#111111] text-[#FFE14D] px-2 py-0.5 font-bold">
              FIG. 01 // BRIEFREADY
            </span>
            <span>DETERMINISTIC RECEIPT VERIFIER</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span>EN + HINGLISH</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#111111] font-bold">OFFLINE-READY</span>
          </div>
        </div>

        {/* Main 12-Column Asymmetric Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Dominant Editorial Lockup */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Eyebrow Stamps — tight, restrained neo-brutalist framing */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-block bg-[#FFE14D] font-mono text-[11px] font-bold uppercase tracking-widest px-3 py-1 border-2 border-[#111111] shadow-[2.5px_2.5px_0_#111111]">
                NO RECEIPT, NO FACT.
              </span>
              <span className="inline-block bg-[#67B7FF] font-mono text-[11px] font-bold uppercase tracking-widest px-3 py-1 border-2 border-[#111111] shadow-[2.5px_2.5px_0_#111111]">
                THE BRIEFREADY CHALLENGE
              </span>
            </div>

            {/* Towering UnFOG Wordmark + Crisp Slogan Hierarchy */}
            <div className="space-y-4">
              <h1 className="sr-only">UnFOG — Foggy request in, clear brief out.</h1>
              <UnfogLogo size="hero" />

              <div className="space-y-2 pt-1">
                <p className="font-editorial italic font-normal text-4xl sm:text-[3.1rem] text-[#111111] leading-[1.02]">
                  foggy request in,
                </p>
                <div className="inline-block bg-[#5CE67D] border-[2.5px] border-[#111111] shadow-[4px_4px_0_#111111] px-4 py-1.5">
                  <span className="font-cinema font-black uppercase text-3xl sm:text-[2.65rem] tracking-[0.03em] leading-none text-[#111111]">
                    CLEAR BRIEF OUT.
                  </span>
                </div>
              </div>
            </div>

            {/* Product Positioning Copy */}
            <p className="text-[15.5px] sm:text-[17px] text-[#222222] leading-[1.65] max-w-[520px] font-medium">
              A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
              Hinglish phrasing, verifies every fact with deterministic code, and keeps every
              unknown marked{' '}
              <span className="font-mono text-sm font-bold bg-[#FFE14D] px-1.5 py-0.5 border-[1.5px] border-[#111111] whitespace-nowrap">
                &ldquo;To be confirmed&rdquo;
              </span>
              .
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/app">
                <BrutalButton variant="yellow" size="lg" className="text-xs sm:text-sm">
                  Open Review Studio
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <Link to="/benchmarks">
                <BrutalButton variant="black" size="lg" className="text-xs sm:text-sm">
                  <FlaskConical className="w-4 h-4 text-[#FFE14D]" />
                  Run 30-Test Bench
                </BrutalButton>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT: Unified High-Craft Dark Terminal Demonstration */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.06, ease: EASE }}
            className="lg:col-span-6"
          >
            {/* Unified Frame: Integrated Sample Switcher + Dark Terminal */}
            <div className="brutal-border-thick brutal-shadow-lg bg-[#121215] overflow-hidden">
              {/* Integrated Sample Tabs Header Bar */}
              <div className="bg-[#FAF6EC] border-b-[2.5px] border-[#111111] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#333333] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#111111] inline-block" aria-hidden="true" />
                  Live Engine Demo
                </span>
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="tablist"
                  aria-label="Sample client requests"
                >
                  {SAMPLE_PRESETS.slice(0, 3).map((preset, idx) => {
                    const isActive = heroPresetIdx === idx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSwitchHeroPreset(idx)}
                        className={`font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#111111] cursor-pointer transition-all ${
                          isActive
                            ? 'bg-[#FFE14D] text-[#111111] shadow-[2px_2px_0_#111111]'
                            : 'bg-white text-[#222222] hover:bg-[#FAF6EC]'
                        }`}
                      >
                        {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Hinglish + PII' : 'Studio App'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Terminal Chrome Titlebar */}
              <div className="bg-[#1C1C21] px-4 py-2.5 border-b border-[#2D2D35] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFE14D]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5CE67D]" />
                  </div>
                  <span className="font-mono text-[11px] text-[#C4C4CC] truncate">
                    braket@unfog ~ zsh · [{heroPreset.sourceChannel}]
                  </span>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#5CE67D] text-[#111111] shrink-0">
                  {heroScanning ? 'SCANNING...' : 'RULES ENGINE'}
                </span>
              </div>

              {/* Terminal Body */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13px] text-[#F4F4F5] space-y-5 min-h-[348px] flex flex-col justify-between">
                {heroScanning ? (
                  <div className="space-y-4 py-2" role="status" aria-label="Running demo scan">
                    <div className="text-[#FFE14D] font-semibold">
                      $ unfog review --mask-pii --verify-receipts
                    </div>
                    <SkeletonBlock dark className="h-16 w-full" />
                    <div className="space-y-2.5 pt-2 border-t border-[#2A2A32]">
                      <SkeletonBlock dark className="h-8 w-full" />
                      <SkeletonBlock dark className="h-8 w-5/6" />
                      <SkeletonBlock dark className="h-8 w-4/5" />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Command Group 1: Source Request */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#5CE67D] font-bold">$ cat request.txt</span>
                        {livePreview.scan.redactions.length > 0 ? (
                          <span className="text-[#FF7EB6] bg-[#FF7EB6]/15 border border-[#FF7EB6]/50 px-2 py-0.5 text-[10px] font-bold">
                            {livePreview.scan.redactions.length} PII MASKED LOCALLY
                          </span>
                        ) : (
                          <span className="text-[#71717A] text-[10px]">
                            {livePreview.scan.maskedText.length} chars
                          </span>
                        )}
                      </div>
                      <div className="bg-[#18181D] border-l-[3px] border-[#FFE14D] px-3.5 py-2.5 text-[#FAF6EC] leading-relaxed whitespace-pre-wrap">
                        &ldquo;{livePreview.scan.maskedText}&rdquo;
                      </div>
                    </div>

                    {/* Command Group 2: Verified Breakdown */}
                    <div className="space-y-3 pt-4 border-t border-[#2A2A32]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#5CE67D] font-bold">
                          $ unfog review --verify-receipts
                        </span>
                        <span className="text-[#A1A1AA] text-[10px]">
                          {livePreview.processingMs}ms · 0 invented
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {/* CONFIRMED ROW */}
                        <div className="grid grid-cols-[96px_32px_1fr] gap-2.5 items-start">
                          <span className="inline-block font-bold text-[#5CE67D] text-[11px] tracking-wider pt-0.5">
                            CONFIRMED
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#5CE67D]/20 text-[#5CE67D] border border-[#5CE67D]/50 text-[11px] font-bold h-5">
                            {confirmedPreview.length}
                          </span>
                          <div className="text-[#E4E4E7] text-xs leading-relaxed truncate">
                            {confirmedPreview
                              .slice(0, 2)
                              .map((i) => `"${i.quote}"`)
                              .join(' · ')}
                          </div>
                        </div>

                        {/* UNCLEAR ROW */}
                        <div className="grid grid-cols-[96px_32px_1fr] gap-2.5 items-start">
                          <span className="inline-block font-bold text-[#FFE14D] text-[11px] tracking-wider pt-0.5">
                            UNCLEAR
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#FFE14D]/20 text-[#FFE14D] border border-[#FFE14D]/50 text-[11px] font-bold h-5">
                            {unclearPreview.length}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {unclearPreview.slice(0, 3).map((i) => (
                              <span
                                key={i.id}
                                className="bg-[#FFE14D]/15 text-[#FFE14D] border border-[#FFE14D]/40 px-1.5 py-0.5 text-[11px]"
                              >
                                &ldquo;{i.quote}&rdquo;
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* MISSING ROW */}
                        <div className="grid grid-cols-[96px_32px_1fr] gap-2.5 items-start">
                          <span className="inline-block font-bold text-[#FF7EB6] text-[11px] tracking-wider pt-0.5">
                            MISSING
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#FF7EB6]/20 text-[#FF7EB6] border border-[#FF7EB6]/50 text-[11px] font-bold h-5">
                            {missingPreview.length}
                          </span>
                          <div className="text-[#FF7EB6] text-xs leading-relaxed">
                            {missingCategoryTags.slice(0, 4).join(', ')}
                            {missingCategoryTags.length > 4
                              ? ` +${missingCategoryTags.length - 4} more`
                              : ''}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Gate Footer Bar inside Terminal */}
                    <div className="pt-4 border-t border-[#2A2A32] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <GateBadge
                          status={livePreview.gate.status}
                          blockingCount={livePreview.gate.blockingCount}
                          size="sm"
                        />
                        <span
                          className="inline-block w-2 h-4 bg-[#5CE67D] animate-terminal-blink"
                          aria-hidden="true"
                        />
                      </div>
                      <Link
                        to={`/app?preset=${heroPreset.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#FFE14D] text-[#111111] hover:bg-[#5CE67D] border-2 border-[#111111] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        Open in Studio
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* FULL-WIDTH ARCHITECTURAL TEAM BRAKET SIGNATURE BAND (Anchors Entire Hero) */}
        <div className="mt-10 sm:mt-12 brutal-border-thick brutal-shadow bg-white">
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#111111]">
            {/* Team Name & Dirac Notation */}
            <div className="md:col-span-4 px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#555555]">
                  TEAM
                </div>
                <div className="font-cinema font-black text-3xl tracking-tight leading-none mt-0.5">
                  BraKet
                </div>
              </div>
              <span className="font-mono text-[11px] font-bold bg-[#FFE14D] border-2 border-[#111111] px-2.5 py-1">
                &lt;messy request | clear brief&gt;
              </span>
            </div>

            {/* Builders & Motto */}
            <div className="md:col-span-4 px-5 py-4 flex flex-col justify-center">
              <div className="font-display font-bold text-sm text-[#111111]">
                Ishan Narayan Shukla + Sanu Mishra
              </div>
              <div className="font-mono text-[11px] font-semibold text-[#444444] mt-0.5">
                BriefReady Challenge · NO RECEIPT, NO FACT.
              </div>
            </div>

            {/* Privacy Guarantee */}
            <div className="md:col-span-4 px-5 py-4 bg-[#FAF6EC] flex items-center gap-2.5 font-mono text-[11px] font-bold text-[#111111]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#15803D]" />
              <span>PII MASKED IN BROWSER · ZERO ACCOUNTS · ZERO DB</span>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC MARQUEE TAPE */}
      <MarqueeTape tone="yellow" />

      {/* ================================================================ */}
      {/* 2. FULL-BLEED DARK CINEMA BAND: PROBLEM + LIVE AI VS UNFOG DIFF  */}
      {/* ================================================================ */}
      <section className="dark-cinema-grid text-[#FAF6EC] border-b-[3px] border-[#111111] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-block font-mono text-xs font-bold uppercase tracking-widest bg-[#FFE14D] text-[#111111] px-3 py-1 border-2 border-[#111111]">
                01 // WHAT THE PROBLEM REALLY IS
              </span>
              <h2 className="font-cinema font-black text-5xl sm:text-7xl lg:text-[5.25rem] tracking-tight leading-[0.92] uppercase">
                <span className="text-[#FFE14D] block">Summaries are easy.</span>
                <span className="text-white block mt-1">Trust is the hard part.</span>
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                When an AI summarizer silently fills in gaps, client and builder end up expecting
                different products. A brief you can actually quote from admits what nobody has
                decided yet.
              </p>
            </div>
          </div>

          {/* Interactive Comparison Switcher: Generic AI Guess vs UnFOG Verified Brief */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 border-[2.5px] border-[#FAF6EC] bg-[#18181D] p-5 sm:p-6 brutal-shadow-yellow space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2E2E36]">
                <div className="font-mono text-xs text-[#A1A1AA]">
                  INPUT: &ldquo;need a modern website for my bakery ASAP. Home, Menu, Contact
                  pages.&rdquo;
                </div>
                <div className="flex border-2 border-[#FAF6EC] overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => setCompareMode('generic')}
                    className={`font-mono text-[11px] font-bold uppercase px-3 py-1.5 cursor-pointer transition-colors ${
                      compareMode === 'generic'
                        ? 'bg-[#FF5C5C] text-white'
                        : 'bg-[#121215] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Typical AI Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode('unfog')}
                    className={`font-mono text-[11px] font-bold uppercase px-3 py-1.5 cursor-pointer transition-colors ${
                      compareMode === 'unfog'
                        ? 'bg-[#5CE67D] text-[#111111]'
                        : 'bg-[#121215] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    UnFOG Verified
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {compareMode === 'generic' ? (
                  <motion.div
                    key="generic"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3 font-mono text-xs sm:text-sm"
                  >
                    <div className="bg-[#FF5C5C]/15 border-2 border-[#FF5C5C] p-3 text-[#FCA5A5] flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      DANGER: Silently invented 3 requirements the client never agreed to!
                    </div>
                    <div className="space-y-2.5">
                      {[
                        'Build a responsive bakery website with online cake ordering & Stripe payments.',
                        'Include full copywriting for Home, Menu, and Contact pages.',
                        'Deliver complete website within 7 business days on custom domain.',
                      ].map((line) => (
                        <div
                          key={line}
                          className="p-3 bg-[#121215] border border-[#3F3F46] flex items-start justify-between gap-3"
                        >
                          <span className="text-[#E4E4E7]">{line}</span>
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#FF5C5C] text-white px-2 py-0.5 text-[10px] font-bold">
                            <XCircle className="w-3 h-3" /> NO RECEIPT
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="unfog"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3 font-mono text-xs sm:text-sm"
                  >
                    <div className="bg-[#5CE67D]/15 border-2 border-[#5CE67D] p-3 text-[#5CE67D] flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      VERIFIED: 0 invented facts. Every Confirmed claim cites verbatim text.
                    </div>
                    <div className="space-y-2.5 text-[#111111]">
                      <div className="p-3 bg-[#5CE67D] border-2 border-[#111111] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          Pages: Home, Menu, Contact — receipt: &ldquo;Home, Menu, Contact
                          pages&rdquo;
                        </span>
                        <LabelBadge label="CONFIRMED" />
                      </div>
                      <div className="p-3 bg-[#FFE14D] border-2 border-[#111111] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          &ldquo;modern&rdquo; (style?) &amp; &ldquo;ASAP&rdquo; (exact date?)
                        </span>
                        <LabelBadge label="UNCLEAR" />
                      </div>
                      <div className="p-3 bg-[#FF7EB6] border-2 border-[#111111] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">
                          Online ordering? Menu copy? Budget? Hosting? -&gt; To be confirmed
                        </span>
                        <LabelBadge label="MISSING" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3 Non-Negotiable Rules Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {[
                {
                  num: 'RULE 01',
                  title: 'LABEL EVERYTHING',
                  desc: 'Confirmed, Unclear, or Missing. Nothing in between.',
                  bg: 'bg-[#5CE67D]',
                },
                {
                  num: 'RULE 02',
                  title: 'QUOTE THE CLIENT',
                  desc: 'Every Confirmed and Unclear claim cites the exact verbatim phrase.',
                  bg: 'bg-[#67B7FF]',
                },
                {
                  num: 'RULE 03',
                  title: 'NEVER INVENT',
                  desc: 'Gaps stay "To be confirmed" from a fixed Decision Checklist. Assumptions are not facts.',
                  bg: 'bg-[#FF7EB6]',
                },
              ].map((rule) => (
                <div
                  key={rule.num}
                  className={`${rule.bg} text-[#111111] border-[2.5px] border-[#111111] p-5 brutal-lift flex-1 flex flex-col justify-center`}
                >
                  <div className="font-mono text-xs font-bold uppercase tracking-widest opacity-80">
                    &gt; {rule.num}
                  </div>
                  <h3 className="font-cinema font-black text-2xl sm:text-3xl tracking-tight mt-0.5 uppercase">
                    {rule.title}
                  </h3>
                  <p className="text-sm font-semibold mt-1 leading-snug">{rule.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 3. MONUMENTAL 3-COLUMN POSTER METRICS STRIP (SLIDE 10)           */}
      {/* ================================================================ */}
      <section className="border-b-[3px] border-[#111111] grid grid-cols-1 md:grid-cols-3 divide-y-[3px] md:divide-y-0 md:divide-x-[3px] divide-[#111111]">
        <div className="bg-[#FFE14D] p-8 sm:p-10 space-y-2">
          <div className="font-mono text-xs font-bold uppercase tracking-widest">
            &gt; TRUST GUARANTEE
          </div>
          <div className="font-cinema font-black text-7xl sm:text-8xl tracking-tight leading-none">
            0
          </div>
          <div className="font-display font-bold text-xl">
            unsupported &ldquo;Confirmed&rdquo; items
          </div>
          <p className="text-sm font-medium leading-relaxed max-w-sm">
            Enforced programmatically by the Receipt Verifier. On our 30-request test set, any
            Confirmed item missing a verbatim quote is a hard failure.
          </p>
        </div>

        <div className="bg-[#67B7FF] p-8 sm:p-10 space-y-2">
          <div className="font-mono text-xs font-bold uppercase tracking-widest">
            &gt; SPEED TARGET
          </div>
          <div className="font-cinema font-black text-7xl sm:text-8xl tracking-tight leading-none">
            &lt;30s
          </div>
          <div className="font-display font-bold text-xl">paste to verified draft brief</div>
          <p className="text-sm font-medium leading-relaxed max-w-sm">
            Zero forms, zero onboarding. Paste one raw message and get a Go/Hold gate, compiled
            brief, and questions immediately.
          </p>
        </div>

        <div className="bg-[#FF7EB6] p-8 sm:p-10 space-y-2">
          <div className="font-mono text-xs font-bold uppercase tracking-widest">
            &gt; CLIENT EFFORT
          </div>
          <div className="font-cinema font-black text-7xl sm:text-8xl tracking-tight leading-none">
            1 REPLY
          </div>
          <div className="font-display font-bold text-xl">collapses blocking decisions</div>
          <p className="text-sm font-medium leading-relaxed max-w-sm">
            Blocking questions are batched with A / B / C choices so non-technical clients settle
            scope in a single WhatsApp or email reply.
          </p>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 4. ANATOMY OF FOUR WORDS + WHO FEELS THIS PAIN                   */}
      {/* ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-16">
        {/* Asymmetric Anatomy Poster */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 brutal-border-thick brutal-shadow bg-[#FFE14D] flex flex-col justify-between overflow-hidden">
            <div className="p-6 sm:p-8 space-y-4">
              <span className="inline-block font-mono text-xs font-bold uppercase bg-[#111111] text-[#FFE14D] px-2.5 py-1">
                ANATOMY OF FOUR WORDS
              </span>
              <h3 className="font-cinema font-black uppercase text-4xl sm:text-5xl leading-[0.96] tracking-tight">
                &ldquo;Build a modern website quickly.&rdquo;
              </h3>
              <p className="text-sm sm:text-base font-semibold leading-relaxed">
                Four innocent words hide <strong>8 blocking decisions</strong>. UnFOG exposes every
                single gap before you quote a price or promise a deadline.
              </p>
            </div>
            <div className="h-3.5 hazard-stripe-hold border-t-[2.5px] border-[#111111]" />
          </div>

          <div className="lg:col-span-7 brutal-border-thick brutal-shadow bg-white p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ANATOMY_QUESTIONS.map((item) => (
              <div
                key={item.num}
                className="border-2 border-[#111111] bg-[#FAF6EC] p-3.5 flex items-start gap-3 hover:bg-[#FFE14D]/40 transition-colors"
              >
                <span className="font-mono text-xs font-bold bg-[#111111] text-[#FFE14D] px-2 py-0.5 shrink-0">
                  {item.num}
                </span>
                <span className="text-sm font-bold leading-snug">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 02: Who Feels This Pain */}
        <div className="space-y-6">
          <SectionHeader
            number="02"
            path="braket@unfog:~/02"
            lead="WHO FEELS THIS"
            accentWord="pain"
            accentColor="blue"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PERSONAS.map((persona) => (
              <TerminalWindow
                key={persona.title}
                title={persona.title}
                tone={persona.tone}
                className="brutal-lift"
                bodyClassName="p-5 flex flex-col justify-between gap-4 relative overflow-hidden"
              >
                <div className="space-y-3 relative z-10">
                  <div className="font-cinema font-black text-4xl opacity-25 leading-none select-none">
                    {persona.idx}
                  </div>
                  <p className="text-sm font-semibold leading-snug">{persona.who}</p>
                  <div className="bg-[#121215] text-[#5CE67D] font-mono text-xs p-3 border-2 border-[#111111] leading-relaxed">
                    {persona.quote}
                  </div>
                </div>
                <div className="space-y-2.5 text-sm border-t-2 border-[#111111]/25 pt-3 relative z-10">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest block">
                      PAIN
                    </span>
                    <p className="leading-snug">{persona.pain}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest block">
                      NEED
                    </span>
                    <p className="font-bold leading-snug">{persona.need}</p>
                  </div>
                </div>
              </TerminalWindow>
            ))}
          </div>

          <TerminalWindow
            title="braket@unfog ~ where-it-happens"
            tone="terminal"
            bodyClassName="p-5 font-mono text-xs sm:text-sm space-y-1.5"
          >
            <div className="flex flex-wrap gap-x-4">
              <span className="text-[#FF7EB6] w-20 shrink-0">$ input</span>
              <span className="text-white">one pasted message, nothing else</span>
            </div>
            <div className="flex flex-wrap gap-x-4">
              <span className="text-[#FFE14D] w-20 shrink-0">$ where</span>
              <span className="text-[#5CE67D]">chat and email threads: WhatsApp, DMs, Gmail</span>
            </div>
            <div className="flex flex-wrap gap-x-4">
              <span className="text-[#67B7FF] w-20 shrink-0">$ tools</span>
              <span className="text-[#FFE14D]">
                none. no forms, no PM tool, no time to ask twice
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4">
              <span className="text-[#B892FF] w-20 shrink-0">$ gap</span>
              <span className="text-white">
                message received ... work started{' '}
                <span className="text-[#FF7EB6] font-bold">&lt;- UnFOG sits here</span>
              </span>
            </div>
          </TerminalWindow>
        </div>

        {/* ================================================================ */}
        {/* 5. INTERACTIVE 7-STEP WORKFLOW                                   */}
        {/* ================================================================ */}
        <div className="space-y-6">
          <SectionHeader
            number="04"
            path="braket@unfog:~/04"
            lead="THE COMPLETE"
            accentWord="workflow"
            accentColor="green"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isSelected = idx === activeStepIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`relative p-3.5 text-left border-[2.5px] border-[#111111] cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#FFE14D] brutal-shadow -translate-y-1'
                      : 'bg-white hover:bg-[#FAF6EC] brutal-shadow-sm'
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold text-[#555555]">{step.num}</div>
                  <div className="font-cinema font-black text-2xl tracking-tight mt-0.5">
                    {step.name}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <TerminalWindow
              title={`${activeStep.path} — Stage ${activeStep.num} / 07`}
              tone={activeStep.tone}
              className="lg:col-span-8"
              bodyClassName="p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-cinema font-black text-3xl sm:text-4xl tracking-tight">
                  {activeStep.num}. {activeStep.name}
                </h3>
                <span className="font-mono text-[11px] font-bold bg-white border-2 border-[#111111] px-2.5 py-0.5">
                  CLICK ANY STAGE ABOVE
                </span>
              </div>
              <p className="text-base font-semibold leading-relaxed">{activeStep.desc}</p>
              <div className="bg-[#121215] text-[#FAF6EC] border-2 border-[#111111] p-4 font-mono text-xs space-y-1.5">
                <div className="text-[#5CE67D]">{activeStep.cmd}</div>
                <div className="text-[#FFE14D]">&gt; {activeStep.out}</div>
              </div>
            </TerminalWindow>

            <TerminalWindow
              title="zsh // order of authority"
              tone="terminal"
              className="lg:col-span-4"
              bodyClassName="p-6 font-mono text-base flex flex-col justify-center space-y-2.5"
            >
              <div className="text-[#5CE67D] font-bold">$ model --suggest</div>
              <div className="text-[#FFE14D] font-bold">$ code --verify</div>
              <div className="text-[#B892FF] font-bold">$ you --decide</div>
              <div className="text-[#A1A1AA] text-sm pt-2 border-t border-[#2E2E34]">
                # in that exact order.
              </div>
            </TerminalWindow>
          </div>
        </div>

        {/* ================================================================ */}
        {/* 6. THREE SHIPPED IMPROVEMENTS + FINAL CINEMATIC CTA              */}
        {/* ================================================================ */}
        <div className="space-y-6">
          <SectionHeader
            number="05"
            path="braket@unfog:~/05"
            lead="BUILT FOR REAL"
            accentWord="freelancers"
            accentColor="orange"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TerminalWindow
              title="> IMPROVEMENT 1: REPLY LOOP"
              tone="blue"
              className="brutal-lift"
              bodyClassName="p-5 space-y-3"
            >
              <RefreshCw className="w-6 h-6 text-[#111111]" />
              <h3 className="font-cinema font-black text-2xl uppercase">Brief v1 → v2 + Diff</h3>
              <p className="text-sm font-medium leading-relaxed">
                Paste the client&rsquo;s WhatsApp or email reply back into UnFOG. Items collapse
                from Missing/Unclear to Confirmed with the answer as the verified quote, flipping
                HOLD to GO live.
              </p>
            </TerminalWindow>

            <TerminalWindow
              title="> IMPROVEMENT 2: HINGLISH MODE"
              tone="green"
              className="brutal-lift"
              bodyClassName="p-5 space-y-3"
            >
              <Languages className="w-6 h-6 text-[#111111]" />
              <h3 className="font-cinema font-black text-2xl uppercase">
                English + Hinglish Lexicon
              </h3>
              <p className="text-sm font-medium leading-relaxed">
                Understands &ldquo;jaldi&rdquo;, &ldquo;thoda modern&rdquo;, &ldquo;simple
                sa&rdquo;, &ldquo;kam budget&rdquo;, &ldquo;wagera&rdquo; and mixed-language
                requests — plus exports friendly Hinglish client replies.
              </p>
            </TerminalWindow>

            <TerminalWindow
              title="> IMPROVEMENT 3: QUESTION PACK"
              tone="pink"
              className="brutal-lift"
              bodyClassName="p-5 space-y-3"
            >
              <MessageSquareQuote className="w-6 h-6 text-[#111111]" />
              <h3 className="font-cinema font-black text-2xl uppercase">
                One-Tap A / B / C Export
              </h3>
              <p className="text-sm font-medium leading-relaxed">
                Every blocking gap gets concrete A / B / C choices and copies in one click as
                WhatsApp text, Email, or Markdown — so clients settle scope in one message.
              </p>
            </TerminalWindow>
          </div>

          {/* Final Cinema CTA Poster */}
          <div className="brutal-border-thick brutal-shadow-lg bg-[#121215] text-[#FAF6EC] overflow-hidden">
            <div className="h-3 hazard-stripe-hold border-b-[2.5px] border-[#111111]" />
            <div className="p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase bg-[#FFE14D] text-[#111111] px-3 py-1">
                  <Terminal className="w-3.5 h-3.5" />
                  Zero Signup · Browser PII Mask · Offline-Ready
                </div>
                <h2 className="font-cinema font-black uppercase text-4xl sm:text-6xl tracking-tight leading-[0.95]">
                  Paste a messy request.{' '}
                  <span className="text-[#FFE14D]">Watch the fog clear.</span>
                </h2>
                <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                  Test 4 authentic sample briefs, inject fake AI hallucinations into the Receipt
                  Verifier, run the v1→v2 Reply Loop, or execute our 30-request Vitest bench live.
                </p>
              </div>
              <div className="flex flex-wrap gap-3.5 shrink-0">
                <Link to="/app">
                  <BrutalButton variant="yellow" size="lg">
                    <FileCheck2 className="w-4 h-4" />
                    Launch Review Studio
                  </BrutalButton>
                </Link>
                <Link to="/how-it-works">
                  <BrutalButton variant="white" size="lg">
                    Inspect Verifier
                  </BrutalButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
