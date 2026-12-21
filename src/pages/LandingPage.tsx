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
    window.setTimeout(() => setHeroScanning(false), 200);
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
    <section className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#0D0D0F] min-h-[calc(100vh-140px)]">
      {/* LAYER 0: Monochrome Halftone Alpine Mountain & Full Moon Artwork */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-85 pointer-events-none select-none"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      {/* Subtle Dark Left-Side Readability Scrim (Preserves Moon & Mountain Peaks) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(13,13,15,0.82) 0%, rgba(13,13,15,0.48) 48%, rgba(13,13,15,0.25) 100%)',
        }}
        aria-hidden="true"
      />

      {/* LAYER 1: Signature Diagonal Blazing Yellow Geometric Slash (Right Side) */}
      <div
        className="hidden lg:block absolute inset-y-0 right-0 w-[44%] bg-[#FACC15] pointer-events-none"
        style={{
          clipPath: 'polygon(36% 0%, 100% 0%, 100% 100%, 4% 100%)',
        }}
        aria-hidden="true"
      />
      {/* Mobile/Tablet Subtle Yellow Diagonal Corner Accent */}
      <div
        className="lg:hidden absolute top-0 right-0 w-44 h-44 bg-[#FACC15] pointer-events-none opacity-90"
        style={{ clipPath: 'polygon(100% 0%, 0% 0%, 100% 100%)' }}
        aria-hidden="true"
      />

      {/* MAIN COVER STAGE CONTAINER WITH 4 VIEWFINDER CORNER BRACKETS */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 py-7 sm:py-9 flex-1 flex flex-col justify-between gap-8">
        {/* Corner Crop Marks (Matches Reference Poster) */}
        <div
          className="pointer-events-none hidden sm:block absolute top-5 left-5 w-5 h-5 border-t-2 border-l-2 border-[#F5F5F0]/80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute top-5 right-5 w-5 h-5 border-t-2 border-r-2 border-[#09090B]/85"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute bottom-24 left-5 w-5 h-5 border-b-2 border-l-2 border-[#F5F5F0]/80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden sm:block absolute bottom-24 right-5 w-5 h-5 border-b-2 border-r-2 border-[#09090B]/85"
          aria-hidden="true"
        />

        {/* CENTER 12-COLUMN POSTER GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto pt-2">
          {/* LEFT: Monumental Editorial Lockup */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="lg:col-span-6 space-y-5"
          >
            {/* Eyebrow Metadata */}
            <div className="font-mono text-xs sm:text-[13px] leading-snug space-y-0.5">
              <div className="text-[#F59E0B] font-semibold tracking-wide">
                Fig. 01 / Brief-Ready
              </div>
              <div className="text-[#E4E4E7] tracking-wide">Deterministic Receipt Verifier</div>
            </div>

            {/* Massive Italic White "Un" + Blazing Yellow "FOG" */}
            <div>
              <h1 className="sr-only">UnFOG — From Fuzzy Requests to Confirmed Briefs.</h1>
              <UnfogLogo size="hero" />
            </div>

            {/* Slanted Yellow Ribbon Slogan */}
            <div className="inline-block -rotate-[1.6deg] bg-[#FACC15] border-2 border-[#09090B] shadow-[6px_6px_0_#000000] px-4 sm:px-5 py-2.5">
              <p className="font-cinema font-black uppercase text-2xl sm:text-[2.15rem] leading-[1.02] tracking-[0.015em] text-[#09090B]">
                FROM FUZZY REQUESTS
                <br />
                TO CONFIRMED BRIEFS.
              </p>
            </div>

            {/* Product Description */}
            <p className="text-sm sm:text-[15.5px] text-[#F4F4F5] leading-[1.65] max-w-[500px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
              Hinglish phrasing, verifies every fact with deterministic code, and keeps every
              unknown marked{' '}
              <span className="inline-block font-mono text-xs sm:text-[13px] font-bold bg-[#FACC15] text-[#09090B] px-1.5 py-0.5 rounded-[2px] whitespace-nowrap">
                &ldquo;To be confirmed&rdquo;
              </span>
              .
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/app">
                <BrutalButton variant="yellow" size="lg" className="text-xs sm:text-sm">
                  Open Review Studio
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <Link to="/benchmarks">
                <BrutalButton variant="white" size="lg" className="text-xs sm:text-sm">
                  <FlaskConical className="w-4 h-4" />
                  Run 30-Test Bench
                </BrutalButton>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT: Floating Dark Terminal Window Across the Yellow Slash */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.06, ease: EASE }}
            className="lg:col-span-6"
          >
            <div className="bg-[#111114] border-2 border-[#F5F5F0] rounded-[8px] shadow-[12px_12px_0_rgba(0,0,0,0.92)] overflow-hidden">
              {/* Terminal Chrome Titlebar */}
              <div className="bg-[#18181D] px-4 py-3 border-b border-[#2B2B33] flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-3 h-3 rounded-full bg-[#FB7185]" />
                    <span className="w-3 h-3 rounded-full bg-[#FACC15]" />
                    <span className="w-3 h-3 rounded-full bg-[#4ADE80]" />
                  </div>
                  <span className="font-mono text-xs text-[#E4E4E7] truncate">
                    braket@unfog:~ review
                  </span>
                </div>
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-[2px] bg-[#34D399] text-[#09090B] shrink-0">
                  {heroScanning ? 'VERIFYING...' : 'VERIFIED LIVE'}
                </span>
              </div>

              {/* Compact Interactive Sample Switcher Bar */}
              <div
                className="bg-[#0D0D0F] px-4 py-2 border-b border-[#23232A] flex flex-wrap items-center justify-between gap-2"
                role="tablist"
                aria-label="Sample client requests"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Demo Input ({heroPreset.sourceChannel}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PRESETS.slice(0, 3).map((preset, idx) => {
                    const active = heroPresetIdx === idx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSwitchHeroPreset(idx)}
                        className={`font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-[2px] border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FACC15] text-[#09090B] border-[#FACC15]'
                            : 'bg-[#18181D] text-[#D4D4D8] border-[#32323B] hover:border-[#FACC15]'
                        }`}
                      >
                        {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Hinglish + PII' : 'Studio App'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Terminal Body */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13px] text-[#F5F5F0] space-y-5 min-h-[296px] flex flex-col justify-between">
                {heroScanning ? (
                  <div className="space-y-4 py-1" role="status" aria-label="Running demo scan">
                    <div className="text-[#4ADE80] font-semibold">
                      &gt; unfog review --verify-receipt
                    </div>
                    <SkeletonBlock dark className="h-14 w-full" />
                    <div className="space-y-2.5 pt-2 border-t border-[#27272E]">
                      <SkeletonBlock dark className="h-6 w-full" />
                      <SkeletonBlock dark className="h-6 w-4/5" />
                      <SkeletonBlock dark className="h-6 w-5/6" />
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Command 1: Source Request */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#4ADE80] font-bold">&gt; cat request.txt</span>
                        {livePreview.scan.redactions.length > 0 ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FB7185]/20 text-[#FB7185] border border-[#FB7185]/50 rounded-[2px]">
                            {livePreview.scan.redactions.length} PII MASKED
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[#F4F4F5] leading-relaxed whitespace-pre-wrap">
                        &ldquo;{livePreview.scan.maskedText}&rdquo;
                      </p>
                    </div>

                    {/* Command 2: Receipt-Verified Breakdown */}
                    <div className="space-y-2.5 pt-3 border-t border-[#27272E]">
                      <div className="text-[#4ADE80] font-bold">
                        &gt; unfog review --verify-receipt
                      </div>

                      <div className="space-y-2 text-xs sm:text-[13px]">
                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#4ADE80]">CONFIRMED</span>
                          <span className="font-bold text-white">{confirmedPreview.length}</span>
                          <span className="text-[#E4E4E7] truncate">
                            {confirmedPreview
                              .slice(0, 2)
                              .map((i) => `"${i.quote}"`)
                              .join(', ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#FACC15]">UNCLEAR</span>
                          <span className="font-bold text-white">{unclearPreview.length}</span>
                          <span className="text-[#E4E4E7] truncate">
                            {unclearPreview
                              .slice(0, 3)
                              .map((i) => `"${i.quote}"`)
                              .join(', ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-[96px_28px_1fr] gap-2 items-baseline">
                          <span className="font-bold text-[#FB7185]">MISSING</span>
                          <span className="font-bold text-white">{missingPreview.length}</span>
                          <span className="text-[#D4D4D8] truncate">
                            {missingCategoryTags
                              .slice(0, 3)
                              .map((t) => `"${t}"`)
                              .join(', ')}
                            {missingCategoryTags.length > 3 ? ', ...' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Terminal Footer: Gate Pill + Blinking Cursor + Open in Studio CTA */}
                    <div className="pt-4 border-t border-[#27272E] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 rounded-[3px] border border-[#09090B] ${
                            livePreview.gate.status === 'GO'
                              ? 'bg-[#4ADE80] text-[#09090B]'
                              : 'bg-[#FB7185] text-[#09090B]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          {livePreview.gate.status === 'GO'
                            ? 'GATE: GO'
                            : `GATE: HOLD (${livePreview.gate.blockingCount} BLOCKING)`}
                        </span>
                        <span
                          className="inline-block w-2.5 h-6 bg-[#4ADE80] animate-terminal-blink"
                          aria-hidden="true"
                        />
                      </div>

                      <Link
                        to={`/app?preset=${heroPreset.id}`}
                        className="inline-flex items-center gap-1.5 bg-[#FACC15] text-[#09090B] hover:bg-[#FDE047] font-mono text-xs font-bold px-4 py-2 rounded-[3px] border border-[#09090B] transition-colors"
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

        {/* BOTTOM ANCHORED CREAM-WHITE SIGNATURE BAR (Matches Reference 1:1) */}
        <div className="bg-[#F4EFE2] text-[#09090B] border-2 border-[#09090B] rounded-[4px] shadow-[6px_6px_0_#000000] px-5 sm:px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-cinema italic font-black text-2xl sm:text-[1.75rem] tracking-wide leading-none text-[#09090B]">
                TEAM BraKet
              </span>
              <span className="hidden md:inline-block w-[1.5px] h-6 bg-[#09090B]/30" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#FACC15] text-[#09090B] border-[1.5px] border-[#09090B] rounded-[3px] px-3 py-1">
                <Sparkles className="w-3.5 h-3.5" />
                messy request | clear brief
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs font-bold uppercase tracking-wider text-[#09090B]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                PII MASKED
              </span>
              <span className="hidden sm:inline-block w-[1px] h-4 bg-[#09090B]/25" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                ZERO DB
              </span>
              <span className="hidden sm:inline-block w-[1px] h-4 bg-[#09090B]/25" aria-hidden="true" />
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
