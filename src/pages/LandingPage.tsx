import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FlaskConical,
  Sparkles,
  WifiOff,
  Zap,
} from 'lucide-react';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { SAMPLE_PRESETS } from '@/engine/samples';
import { CATEGORY_META } from '@/engine/types';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SkeletonBlock } from '@/components/ui/BrutalSkeleton';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

const EASE = [0.22, 1, 0.36, 1] as const;

export function LandingPage() {
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);
  const [heroScanning, setHeroScanning] = useState(false);

  const heroPreset = SAMPLE_PRESETS[heroPresetIdx];

  const livePreview = useMemo(
    () => reviewBriefDeterministic(heroPreset.text, { pack: heroPreset.pack }),
    [heroPreset]
  );

  const handleSwitchHeroPreset = (idx: number) => {
    if (idx === heroPresetIdx) return;
    setHeroScanning(true);
    setHeroPresetIdx(idx);
    window.setTimeout(() => setHeroScanning(false), 180);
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
    <section className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#0B0B0B] min-h-[calc(100vh-146px)]">
      {/* EXACT SUPPLIED BACKGROUND ASSET (Moon + Foggy Alpine Mountain Peak + Diagonal Yellow Slash) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none select-none"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      {/* Ultra-light left-edge legibility vignette ONLY — keeps moon, mountains & yellow slash 100% vivid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(92deg, rgba(11,11,11,0.42) 0%, rgba(11,11,11,0.14) 42%, rgba(11,11,11,0) 70%)',
        }}
        aria-hidden="true"
      />

      {/* MAIN COVER STAGE CONTAINER WITH 4 CORNER VIEWFINDER BRACKETS */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 py-7 sm:py-9 flex-1 flex flex-col justify-between gap-7">
        {/* 4 Viewfinder Corner Brackets matching reference screenshot */}
        <div
          className="pointer-events-none hidden sm:block absolute top-5 left-5 w-5 h-5 border-t-2 border-l-2 border-[#FFFFFF]/85"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute top-5 right-5 w-5 h-5 border-t-2 border-r-2 border-[#0B0B0B]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute bottom-24 left-5 w-5 h-5 border-b-2 border-l-2 border-[#FFFFFF]/85"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute bottom-24 right-5 w-5 h-5 border-b-2 border-r-2 border-[#FFFFFF]/80"
          aria-hidden="true"
        />

        {/* TWO-COLUMN HERO COMPOSITION (EXACT REFERENCE PROPORTIONS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto pt-2">
          {/* LEFT COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="lg:col-span-6 space-y-5"
          >
            {/* Eyebrow Metadata (Exact Reference Placement & Style) */}
            <div className="font-mono text-xs sm:text-[13px] leading-snug space-y-0.5 pl-1">
              <div className="text-[#F59E0B] font-semibold tracking-wide">
                Fig. 01 / Brief-Ready
              </div>
              <div className="text-[#E5E5E5] tracking-wide">Deterministic Receipt Verifier</div>
            </div>

            {/* Oversized Slanted White "Un" + Bright Yellow "FOG" Wordmark */}
            <div className="pt-0.5">
              <h1 className="sr-only">UnFOG — From Fuzzy Requests to Confirmed Briefs.</h1>
              <UnfogLogo size="hero" />
            </div>

            {/* Slanted Solid Yellow Ribbon Headline (Exact Reference Copy & Tilt) */}
            <div className="inline-block -rotate-[1.6deg] bg-[#FFD900] border-2 border-[#0B0B0B] shadow-[6px_6px_0_#000000] px-4 sm:px-5 py-2.5">
              <p className="font-poster uppercase text-xl sm:text-[1.75rem] leading-[1.08] tracking-[-0.01em] text-[#0B0B0B] -skew-x-[6deg]">
                FROM FUZZY REQUESTS
                <br />
                TO CONFIRMED BRIEFS.
              </p>
            </div>

            {/* Description Copy with Inline Yellow "To be confirmed" Highlight */}
            <p className="text-sm sm:text-[15.5px] text-[#F5EBDD] leading-[1.6] max-w-[490px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
              A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
              Hinglish phrasing, verifies every fact with deterministic code, and keeps every
              unknown marked{' '}
              <span className="inline-block font-mono text-xs sm:text-[13px] font-bold bg-[#FFD900] text-[#0B0B0B] px-1.5 py-0.5 rounded-[2px] whitespace-nowrap">
                &ldquo;To be confirmed&rdquo;
              </span>
              .
            </p>

            {/* Primary (Yellow) + Secondary (Crisp White w/ Flask Icon) Buttons — Exact Reference Match */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/app">
                <BrutalButton variant="yellow" size="lg" className="rounded-[2px]">
                  OPEN REVIEW STUDIO
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <Link to="/benchmarks">
                <BrutalButton variant="white" size="lg" className="rounded-[2px]">
                  <FlaskConical className="w-4 h-4" />
                  RUN 30-TEST BENCH
                </BrutalButton>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT COLUMN — LARGE DARK TERMINAL FLOATING OVER THE YELLOW SLASH */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.05, ease: EASE }}
            className="lg:col-span-6 space-y-2.5"
          >
            {/* Subtle Unobtrusive Sample Switcher Above Terminal (Keeps Terminal Chrome 100% Pure to Reference) */}
            <div
              className="flex flex-wrap items-center justify-end gap-1.5"
              role="tablist"
              aria-label="Preview sample requests"
            >
              {SAMPLE_PRESETS.slice(0, 3).map((preset, idx) => {
                const active = heroPresetIdx === idx;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitchHeroPreset(idx)}
                    className={`font-mono text-[10.5px] font-bold px-2.5 py-1 border-2 border-[#0B0B0B] cursor-pointer transition-all ${
                      active
                        ? 'bg-[#0B0B0B] text-[#FFD900] shadow-[2px_2px_0_#000000]'
                        : 'bg-[#171717]/90 text-[#F5EBDD] hover:bg-[#0B0B0B]'
                    }`}
                  >
                    {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Hinglish + PII' : 'Studio App'}
                  </button>
                );
              })}
            </div>

            {/* Reference-Exact Dark Terminal Card */}
            <div className="bg-[#0E0E10] border-[2.5px] border-[#FFFFFF] rounded-[8px] shadow-[12px_12px_0_rgba(0,0,0,0.92)] overflow-hidden">
              {/* Terminal Header */}
              <div className="bg-[#171717] px-4 py-3 border-b border-[#2B2B2B] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-3 h-3 rounded-full bg-[#F04F8D]" />
                    <span className="w-3 h-3 rounded-full bg-[#FFD900]" />
                    <span className="w-3 h-3 rounded-full bg-[#20E879]" />
                  </div>
                  <span className="font-mono text-xs text-[#F5EBDD] truncate">
                    braket@unfog:~ review
                  </span>
                </div>
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-[2px] bg-[#20E879] text-[#0B0B0B] shrink-0">
                  {heroScanning ? 'SCANNING...' : 'VERIFIED LIVE'}
                </span>
              </div>

              {/* Terminal Body */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13.5px] text-[#FFFFFF] space-y-5 min-h-[296px] flex flex-col justify-between">
                {heroScanning ? (
                  <div className="space-y-4 py-1" role="status" aria-label="Running preview scan">
                    <div className="text-[#20E879] font-bold">
                      &gt; unfog review --verify-receipt
                    </div>
                    <SkeletonBlock dark className="h-14 w-full" />
                    <div className="space-y-2.5 pt-2 border-t border-[#262626]">
                      <SkeletonBlock dark className="h-6 w-full" />
                      <SkeletonBlock dark className="h-6 w-4/5" />
                      <SkeletonBlock dark className="h-6 w-5/6" />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Command 1 */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#20E879] font-bold">&gt; cat request.txt</span>
                        {livePreview.scan.redactions.length > 0 ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-[#F04F8D]/20 text-[#F04F8D] border border-[#F04F8D] rounded-[2px]">
                            {livePreview.scan.redactions.length} PII MASKED
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[#F5EBDD] leading-relaxed whitespace-pre-wrap">
                        &ldquo;{livePreview.scan.maskedText}&rdquo;
                      </p>
                    </div>

                    {/* Command 2 */}
                    <div className="space-y-3 pt-3 border-t border-[#262626]">
                      <div className="text-[#20E879] font-bold">
                        &gt; unfog review --verify-receipt
                      </div>

                      <div className="space-y-2.5 text-xs sm:text-[13px]">
                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#20E879]">CONFIRMED</span>
                          <span className="font-bold text-[#FFFFFF]">{confirmedPreview.length}</span>
                          <span className="text-[#F5EBDD] truncate">
                            {confirmedPreview
                              .slice(0, 2)
                              .map((i) => `"${i.quote}"`)
                              .join(', ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#FFD900]">UNCLEAR</span>
                          <span className="font-bold text-[#FFFFFF]">{unclearPreview.length}</span>
                          <span className="text-[#F5EBDD] truncate">
                            {unclearPreview
                              .slice(0, 3)
                              .map((i) => `"${i.quote}"`)
                              .join(', ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#F04F8D]">MISSING</span>
                          <span className="font-bold text-[#FFFFFF]">{missingPreview.length}</span>
                          <span className="text-[#F5EBDD]/85 truncate">
                            {missingCategoryTags
                              .slice(0, 3)
                              .map((t) => `"${t}"`)
                              .join(', ')}
                            {missingCategoryTags.length > 3 ? ', ...' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Terminal Bottom Bar: Gate Pill + Blinking Green Cursor + Open in Studio Button */}
                    <div className="pt-4 border-t border-[#262626] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 rounded-[3px] border border-[#0B0B0B] ${
                            livePreview.gate.status === 'GO'
                              ? 'bg-[#20E879] text-[#0B0B0B]'
                              : 'bg-[#F04F8D] text-[#0B0B0B]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          {livePreview.gate.status === 'GO'
                            ? 'GATE: GO'
                            : `GATE: HOLD (${livePreview.gate.blockingCount} BLOCKING)`}
                        </span>
                        <span
                          className="inline-block w-2.5 h-6 bg-[#20E879] animate-terminal-blink"
                          aria-hidden="true"
                        />
                      </div>

                      <Link
                        to={`/app?preset=${heroPreset.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#FFD900] text-[#0B0B0B] hover:bg-[#FFFFFF] font-mono text-xs font-bold px-4 py-2 rounded-[3px] border border-[#0B0B0B] transition-colors"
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

        {/* BOTTOM WARM IVORY TEAM SIGNATURE STRIP (EXACT REFERENCE MATCH) */}
        <div className="bg-[#F5EBDD] text-[#0B0B0B] border-[2.5px] border-[#0B0B0B] rounded-[4px] shadow-[6px_6px_0_#000000] px-5 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-poster -skew-x-[10deg] text-xl sm:text-2xl tracking-tight leading-none text-[#0B0B0B]">
                TEAM BRaKeT
              </span>
              <span className="hidden md:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/30" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#FFD900] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B] rounded-[3px] px-3 py-1">
                <Sparkles className="w-3.5 h-3.5" />
                messy request | clear brief
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0B0B0B]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                PII MASKED
              </span>
              <span className="hidden sm:inline-block w-[1.5px] h-4 bg-[#0B0B0B]/30" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                ZERO DB
              </span>
              <span className="hidden sm:inline-block w-[1.5px] h-4 bg-[#0B0B0B]/30" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5" />
                OFFLINE READY
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
