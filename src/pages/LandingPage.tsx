import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FlaskConical,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { SAMPLE_PRESETS } from '@/engine/samples';
import { CATEGORY_META } from '@/engine/types';
import { GateBadge, LabelBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SkeletonBlock } from '@/components/ui/BrutalSkeleton';
import { MarqueeTape } from '@/components/ui/MarqueeTape';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

const EASE = [0.22, 1, 0.36, 1] as const;

const MAGAZINE_INDEX = [
  {
    num: '01',
    to: '/app',
    title: 'Review Studio',
    desc: 'Paste a message, verify receipts, compile brief & run Reply Loop v1 → v2.',
    badge: 'CORE APP',
    bg: 'bg-[#F6C8CC] text-[#1C1B16]',
  },
  {
    num: '02',
    to: '/how-it-works',
    title: 'Verifier & Lexicon',
    desc: '4-stage pipeline, live Receipt Verifier sandbox & EN + Hinglish fog lexicon.',
    badge: 'ARCHITECTURE',
    bg: 'bg-[#E0E5DA] text-[#1C1B16]',
  },
  {
    num: '03',
    to: '/benchmarks',
    title: '30-Test Bench',
    desc: 'Run the live 30-request Vitest corpus proving 0 unsupported Confirmed items.',
    badge: 'EVIDENCE',
    bg: 'bg-[#807245] text-[#F5F7F2]',
  },
  {
    num: '04',
    to: '/about',
    title: 'Team BraKet',
    desc: 'Who built UnFOG, honest scope boundaries, privacy design & roadmap.',
    badge: 'CREDITS',
    bg: 'bg-[#AF8D84] text-[#1C1B16]',
  },
];

export function LandingPage() {
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);
  const [heroScanning, setHeroScanning] = useState(false);
  const [compareMode, setCompareMode] = useState<'generic' | 'unfog'>('unfog');

  const heroPreset = SAMPLE_PRESETS[heroPresetIdx];

  const livePreview = useMemo(
    () => reviewBriefDeterministic(heroPreset.text, { pack: heroPreset.pack }),
    [heroPreset]
  );

  const handleSwitchHeroPreset = (idx: number) => {
    if (idx === heroPresetIdx) return;
    setHeroScanning(true);
    setHeroPresetIdx(idx);
    window.setTimeout(() => setHeroScanning(false), 210);
  };

  const confirmedPreview = livePreview.items.filter((i) => i.label === 'CONFIRMED');
  const unclearPreview = livePreview.items.filter((i) => i.label === 'UNCLEAR');
  const missingPreview = livePreview.items.filter((i) => i.label === 'MISSING');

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
      {/* SCREEN 1: EDITORIAL MAGAZINE COVER SPREAD                        */}
      {/* ================================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-8 sm:pb-10">
        {/* Magazine Issue Masthead Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-6 border-b-2 border-[#1C1B16] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B382D]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-[#1C1B16] text-[#F6C8CC] px-2 py-0.5 font-bold">
              ISSUE 01 // BRIEFREADY
            </span>
            <span>DETERMINISTIC RECEIPT VERIFIER</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span>EN + HINGLISH</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#1C1B16] font-bold">OFFLINE-READY</span>
          </div>
        </div>

        {/* Cover Stage: Left Masthead Lockup + Right Unified Dark Terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT COVER COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="lg:col-span-6 space-y-5"
          >
            {/* Eyebrow Stamps */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-block bg-[#F6C8CC] text-[#1C1B16] font-mono text-[11px] font-bold uppercase tracking-widest px-3 py-1 border-2 border-[#1C1B16] shadow-[2.5px_2.5px_0_#1C1B16]">
                NO RECEIPT, NO FACT.
              </span>
              <span className="inline-block bg-[#AF8D84] text-[#F5F7F2] font-mono text-[11px] font-bold uppercase tracking-widest px-3 py-1 border-2 border-[#1C1B16] shadow-[2.5px_2.5px_0_#1C1B16]">
                THE BRIEFREADY CHALLENGE
              </span>
            </div>

            {/* Towering UnFOG Masthead + Slogan */}
            <div className="space-y-3">
              <h1 className="sr-only">UnFOG — Foggy request in, clear brief out.</h1>
              <UnfogLogo size="hero" />

              <div className="space-y-1.5 pt-0.5">
                <p className="font-editorial italic font-normal text-3xl sm:text-[2.75rem] text-[#1C1B16] leading-[1.02]">
                  foggy request in,
                </p>
                <div className="inline-block bg-[#807245] border-[2.5px] border-[#1C1B16] shadow-[4px_4px_0_#1C1B16] px-4 py-1">
                  <span className="font-cinema font-black uppercase text-3xl sm:text-[2.45rem] tracking-[0.03em] leading-none text-[#F5F7F2]">
                    CLEAR BRIEF OUT.
                  </span>
                </div>
              </div>
            </div>

            {/* Concise Editorial Deck Copy */}
            <p className="text-[15px] sm:text-base text-[#2D2B22] leading-[1.6] max-w-[500px] font-medium">
              A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
              Hinglish phrasing, verifies every fact with code, and keeps every unknown marked{' '}
              <span className="font-mono text-[13px] font-bold bg-[#F6C8CC] text-[#1C1B16] px-1.5 py-0.5 border-[1.5px] border-[#1C1B16] whitespace-nowrap">
                &ldquo;To be confirmed&rdquo;
              </span>
              .
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <Link to="/app">
                <BrutalButton variant="yellow" size="md" className="text-xs sm:text-sm px-5 py-3">
                  Open Review Studio
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <Link to="/benchmarks">
                <BrutalButton variant="black" size="md" className="text-xs sm:text-sm px-5 py-3">
                  <FlaskConical className="w-4 h-4 text-[#F6C8CC]" />
                  Run 30-Test Bench
                </BrutalButton>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT COVER COLUMN: UNIFIED DARK TERMINAL DEMONSTRATION */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: EASE }}
            className="lg:col-span-6"
          >
            <div className="brutal-border-thick brutal-shadow-lg bg-[#1C1B16] overflow-hidden">
              {/* Integrated Sample Switcher Bar */}
              <div className="bg-[#F5F7F2] border-b-[2.5px] border-[#1C1B16] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#3B382D] inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-[#807245] inline-block" aria-hidden="true" />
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
                        className={`font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#1C1B16] cursor-pointer transition-all ${
                          isActive
                            ? 'bg-[#F6C8CC] text-[#1C1B16] shadow-[2px_2px_0_#1C1B16]'
                            : 'bg-[#E0E5DA] text-[#1C1B16] hover:bg-[#F5F7F2]'
                        }`}
                      >
                        {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Hinglish + PII' : 'Studio App'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Terminal Chrome Titlebar */}
              <div className="bg-[#26241E] px-4 py-2 border-b border-[#3A372E] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F6C8CC]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#AF8D84]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E0E5DA]" />
                  </div>
                  <span className="font-mono text-[11px] text-[#E0E5DA]/85 truncate">
                    braket@unfog ~ zsh · [{heroPreset.sourceChannel}]
                  </span>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#807245] text-[#F5F7F2] shrink-0">
                  {heroScanning ? 'SCANNING...' : 'RULES ENGINE'}
                </span>
              </div>

              {/* Terminal Output */}
              <div className="p-4 sm:p-5 font-mono text-xs text-[#E0E5DA] space-y-4 min-h-[300px] flex flex-col justify-between">
                {heroScanning ? (
                  <div className="space-y-3.5 py-1" role="status" aria-label="Running demo scan">
                    <div className="text-[#F6C8CC] font-semibold">
                      $ unfog review --mask-pii --verify-receipts
                    </div>
                    <SkeletonBlock dark className="h-14 w-full" />
                    <div className="space-y-2 pt-2 border-t border-[#343228]">
                      <SkeletonBlock dark className="h-7 w-full" />
                      <SkeletonBlock dark className="h-7 w-5/6" />
                      <SkeletonBlock dark className="h-7 w-4/5" />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Command 1 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#E0E5DA] font-bold">$ cat request.txt</span>
                        {livePreview.scan.redactions.length > 0 ? (
                          <span className="text-[#F6C8CC] bg-[#F6C8CC]/15 border border-[#F6C8CC]/50 px-2 py-0.5 text-[10px] font-bold">
                            {livePreview.scan.redactions.length} PII MASKED LOCALLY
                          </span>
                        ) : (
                          <span className="text-[#AF8D84] text-[10px]">
                            {livePreview.scan.maskedText.length} chars
                          </span>
                        )}
                      </div>
                      <div className="bg-[#24221C] border-l-[3px] border-[#807245] px-3 py-2 text-[#F5F7F2] leading-relaxed whitespace-pre-wrap">
                        &ldquo;{livePreview.scan.maskedText}&rdquo;
                      </div>
                    </div>

                    {/* Command 2 */}
                    <div className="space-y-2.5 pt-3 border-t border-[#343228]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#E0E5DA] font-bold">
                          $ unfog review --verify-receipts
                        </span>
                        <span className="text-[#AF8D84] text-[10px]">
                          {livePreview.processingMs}ms · 0 invented
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="grid grid-cols-[90px_28px_1fr] gap-2 items-start">
                          <span className="font-bold text-[#E0E5DA] text-[11px] tracking-wider pt-0.5">
                            CONFIRMED
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#807245] text-[#F5F7F2] text-[11px] font-bold h-5">
                            {confirmedPreview.length}
                          </span>
                          <div className="text-[#E0E5DA]/90 text-xs leading-relaxed truncate">
                            {confirmedPreview
                              .slice(0, 2)
                              .map((i) => `"${i.quote}"`)
                              .join(' · ')}
                          </div>
                        </div>

                        <div className="grid grid-cols-[90px_28px_1fr] gap-2 items-start">
                          <span className="font-bold text-[#AF8D84] text-[11px] tracking-wider pt-0.5">
                            UNCLEAR
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#AF8D84]/25 text-[#E0E5DA] border border-[#AF8D84]/60 text-[11px] font-bold h-5">
                            {unclearPreview.length}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {unclearPreview.slice(0, 3).map((i) => (
                              <span
                                key={i.id}
                                className="bg-[#AF8D84]/20 text-[#E0E5DA] border border-[#AF8D84]/50 px-1.5 py-0.5 text-[11px]"
                              >
                                &ldquo;{i.quote}&rdquo;
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-[90px_28px_1fr] gap-2 items-start">
                          <span className="font-bold text-[#F6C8CC] text-[11px] tracking-wider pt-0.5">
                            MISSING
                          </span>
                          <span className="inline-flex items-center justify-center bg-[#F6C8CC]/20 text-[#F6C8CC] border border-[#F6C8CC]/50 text-[11px] font-bold h-5">
                            {missingPreview.length}
                          </span>
                          <div className="text-[#F6C8CC] text-xs leading-relaxed">
                            {missingCategoryTags.slice(0, 4).join(', ')}
                            {missingCategoryTags.length > 4
                              ? ` +${missingCategoryTags.length - 4} more`
                              : ''}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Gate & CTA Footer */}
                    <div className="pt-3 border-t border-[#343228] flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <GateBadge
                          status={livePreview.gate.status}
                          blockingCount={livePreview.gate.blockingCount}
                          size="sm"
                        />
                        <span
                          className="inline-block w-2 h-3.5 bg-[#E0E5DA] animate-terminal-blink"
                          aria-hidden="true"
                        />
                      </div>
                      <Link
                        to={`/app?preset=${heroPreset.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#F6C8CC] text-[#1C1B16] hover:bg-[#807245] hover:text-[#F5F7F2] border-2 border-[#1C1B16] px-3 py-1 text-[11px] font-bold uppercase tracking-wider transition-colors"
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

        {/* FULL-WIDTH MAGAZINE COVER SIGNATURE BAND (TEAM BRAKET) */}
        <div className="mt-7 sm:mt-8 brutal-border-thick brutal-shadow bg-[#F5F7F2]">
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#1C1B16]">
            <div className="md:col-span-4 px-5 py-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#807245]">
                  TEAM
                </div>
                <div className="font-cinema font-black text-3xl tracking-tight leading-none mt-0.5 text-[#1C1B16]">
                  BraKet
                </div>
              </div>
              <span className="font-mono text-[11px] font-bold bg-[#F6C8CC] text-[#1C1B16] border-2 border-[#1C1B16] px-2.5 py-1">
                &lt;messy request | clear brief&gt;
              </span>
            </div>

            <div className="md:col-span-4 px-5 py-3.5 flex flex-col justify-center">
              <div className="font-display font-bold text-sm text-[#1C1B16]">
                Ishan Narayan Shukla + Sanu Mishra
              </div>
              <div className="font-mono text-[11px] font-semibold text-[#524E42] mt-0.5">
                BriefReady Challenge · NO RECEIPT, NO FACT.
              </div>
            </div>

            <div className="md:col-span-4 px-5 py-3.5 bg-[#E0E5DA] flex items-center gap-2.5 font-mono text-[11px] font-bold text-[#1C1B16]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#807245]" />
              <span>PII MASKED IN BROWSER · ZERO ACCOUNTS · ZERO DB</span>
            </div>
          </div>
        </div>
      </section>

      {/* KINETIC MAGAZINE STRIP */}
      <MarqueeTape tone="pink" />

      {/* ================================================================ */}
      {/* SCREEN 2: COMPACT EDITORIAL PROOF SPREAD + ISSUE DIRECTORY       */}
      {/* ================================================================ */}
      <section className="dark-cinema-grid text-[#E0E5DA] border-b-[3px] border-[#1C1B16] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Compact 3-Metric Editorial Ribbon */}
          <div className="grid grid-cols-1 md:grid-cols-3 border-[2.5px] border-[#1C1B16] divide-y-[2.5px] md:divide-y-0 md:divide-x-[2.5px] divide-[#1C1B16] brutal-shadow-blush">
            <div className="bg-[#807245] text-[#F5F7F2] px-5 py-4 flex items-center gap-4">
              <span className="font-cinema font-black text-5xl leading-none shrink-0">0</span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F6C8CC]">
                  TRUST GUARANTEE
                </div>
                <div className="font-display font-bold text-sm leading-tight">
                  Unsupported &ldquo;Confirmed&rdquo; items — verified by code
                </div>
              </div>
            </div>
            <div className="bg-[#AF8D84] text-[#1C1B16] px-5 py-4 flex items-center gap-4">
              <span className="font-cinema font-black text-5xl leading-none shrink-0">&lt;30s</span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  SPEED TARGET
                </div>
                <div className="font-display font-bold text-sm leading-tight">
                  One pasted WhatsApp or email to verified brief &amp; gate
                </div>
              </div>
            </div>
            <div className="bg-[#F6C8CC] text-[#1C1B16] px-5 py-4 flex items-center gap-4">
              <span className="font-cinema font-black text-5xl leading-none shrink-0">1</span>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  CLIENT REPLY
                </div>
                <div className="font-display font-bold text-sm leading-tight">
                  A/B/C Collapse Questions settle scope &amp; compile Brief v2
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Proof Spread: Typical AI vs UnFOG + Issue Directory */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 border-[2.5px] border-[#E0E5DA] bg-[#24221C] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#3A372E]">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F6C8CC]">
                    WHY UNFOG // SUMMARIES ARE EASY. TRUST IS HARD.
                  </span>
                  <h2 className="font-cinema font-black uppercase text-2xl sm:text-3xl text-[#F5F7F2] tracking-tight mt-0.5">
                    Receipts, Not Guesses.
                  </h2>
                </div>
                <div className="flex border-2 border-[#E0E5DA] overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => setCompareMode('generic')}
                    className={`font-mono text-[11px] font-bold uppercase px-3 py-1.5 cursor-pointer transition-colors ${
                      compareMode === 'generic'
                        ? 'bg-[#F6C8CC] text-[#1C1B16]'
                        : 'bg-[#1C1B16] text-[#AF8D84] hover:text-[#E0E5DA]'
                    }`}
                  >
                    Typical AI
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareMode('unfog')}
                    className={`font-mono text-[11px] font-bold uppercase px-3 py-1.5 cursor-pointer transition-colors ${
                      compareMode === 'unfog'
                        ? 'bg-[#807245] text-[#F5F7F2]'
                        : 'bg-[#1C1B16] text-[#AF8D84] hover:text-[#E0E5DA]'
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
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.14 }}
                    className="space-y-2.5 font-mono text-xs"
                  >
                    <div className="bg-[#F6C8CC]/15 border border-[#F6C8CC] px-3 py-2 text-[#F6C8CC] flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      Silently invents features, timelines &amp; copywriting the client never asked
                      for.
                    </div>
                    {[
                      'Build responsive bakery site with online cake ordering & Stripe payments.',
                      'Include full menu copywriting and launch within 7 days on custom domain.',
                    ].map((line) => (
                      <div
                        key={line}
                        className="p-2.5 bg-[#1C1B16] border border-[#3A372E] flex items-center justify-between gap-3"
                      >
                        <span className="text-[#E0E5DA]">{line}</span>
                        <span className="shrink-0 inline-flex items-center gap-1 bg-[#F6C8CC] text-[#1C1B16] px-2 py-0.5 text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> NO RECEIPT
                        </span>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="unfog"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.14 }}
                    className="space-y-2.5 font-mono text-xs"
                  >
                    <div className="bg-[#807245]/25 border border-[#807245] px-3 py-2 text-[#E0E5DA] flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-[#F6C8CC]" />
                      Model suggests -&gt; Code verifies verbatim -&gt; You decide.
                    </div>
                    <div className="p-2.5 bg-[#807245] text-[#F5F7F2] border-2 border-[#1C1B16] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        Pages: Home, Menu, Contact — quote: &ldquo;Home, Menu, Contact pages&rdquo;
                      </span>
                      <LabelBadge label="CONFIRMED" />
                    </div>
                    <div className="p-2.5 bg-[#AF8D84] text-[#1C1B16] border-2 border-[#1C1B16] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        &ldquo;modern&rdquo; (which style?) &amp; &ldquo;ASAP&rdquo; (which date?)
                      </span>
                      <LabelBadge label="UNCLEAR" />
                    </div>
                    <div className="p-2.5 bg-[#F6C8CC] text-[#1C1B16] border-2 border-[#1C1B16] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        Ordering, menu copy, budget, hosting -&gt; To be confirmed
                      </span>
                      <LabelBadge label="MISSING" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compact Magazine Table-of-Contents Directory */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MAGAZINE_INDEX.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`${item.bg} border-[2.5px] border-[#1C1B16] p-4 brutal-lift flex flex-col justify-between gap-3 group`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold bg-[#1C1B16] text-[#E0E5DA] px-2 py-0.5">
                      {item.num} · {item.badge}
                    </span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div>
                    <h3 className="font-cinema font-black uppercase text-2xl leading-none">
                      {item.title}
                    </h3>
                    <p className="text-xs font-semibold leading-snug mt-1.5 opacity-90">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
