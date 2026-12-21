import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FlaskConical,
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
      {/* LAYER 0: Monochrome Cratered Full Moon & Jagged Alpine Mountain Range */}
      <div
        className="absolute inset-0 bg-cover bg-[position:center_bottom] bg-no-repeat opacity-95 pointer-events-none select-none"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      {/* Restrained Atmospheric Vignette + Subtle Mountain Fog (Preserves Moon & Peaks!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(96deg, rgba(11,11,11,0.72) 0%, rgba(11,11,11,0.34) 44%, rgba(11,11,11,0.12) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(11,11,11,0.78) 0%, rgba(11,11,11,0) 100%)',
        }}
        aria-hidden="true"
      />

      {/* LAYER 1: Massive Saturated Yellow (#FFD900) Diagonal Geometric Shape (Upper-Right -> Lower-Right) */}
      <div
        className="hidden lg:block absolute inset-y-0 right-0 w-[43%] bg-[#FFD900] pointer-events-none"
        style={{
          clipPath: 'polygon(38% 0%, 100% 0%, 100% 100%, 6% 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="lg:hidden absolute top-0 right-0 w-40 h-40 bg-[#FFD900] pointer-events-none"
        style={{ clipPath: 'polygon(100% 0%, 0% 0%, 100% 100%)' }}
        aria-hidden="true"
      />

      {/* MAIN COVER STAGE WITH 4 VIEWFINDER CORNER BRACKETS */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 py-7 sm:py-9 flex-1 flex flex-col justify-between gap-8">
        {/* Corner Registration Crop Marks */}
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
          className="pointer-events-none hidden sm:block absolute bottom-24 right-5 w-5 h-5 border-b-2 border-r-2 border-[#0B0B0B]"
          aria-hidden="true"
        />

        {/* TWO-COLUMN EDITORIAL HERO COMPOSITION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto pt-1">
          {/* LEFT COLUMN */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="lg:col-span-6 space-y-4 sm:space-y-5"
          >
            {/* Top Technical Metadata */}
            <div className="font-mono text-[11px] sm:text-xs uppercase tracking-widest leading-relaxed space-y-0.5">
              <div className="text-[#FFD900] font-bold">FIG. 01 // BRIEFREADY</div>
              <div className="text-[#F5EBDD]">DETERMINISTIC RECEIPT VERIFIER</div>
            </div>

            {/* Dual Neo-Brutalist Eyebrow Labels (Yellow + Electric Green) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-block bg-[#FFD900] text-[#0B0B0B] font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 border-2 border-[#0B0B0B] shadow-[3px_3px_0_#000000]">
                NO RECEIPT, NO FACT.
              </span>
              <span className="inline-block bg-[#20E879] text-[#0B0B0B] font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 border-2 border-[#0B0B0B] shadow-[3px_3px_0_#000000]">
                THE BRIEFREADY CHALLENGE
              </span>
            </div>

            {/* Monumental UnFOG Wordmark */}
            <div className="pt-0.5">
              <h1 className="sr-only">UnFOG — Foggy Request In. Clear Brief Out.</h1>
              <UnfogLogo size="hero" />
            </div>

            {/* Heavy Italic Condensed Slogan: Line 1 White + Line 2 on Yellow Block with Hard Shadow */}
            <div className="space-y-1.5">
              <p className="font-cinema italic font-black uppercase text-3xl sm:text-[2.45rem] leading-[0.95] tracking-tight text-[#FFFFFF] drop-shadow-[3px_3px_0_#000000]">
                FOGGY REQUEST IN.
              </p>
              <div className="inline-block -rotate-[1.2deg] bg-[#FFD900] border-2 border-[#0B0B0B] shadow-[6px_6px_0_#000000] px-4 py-1.5">
                <span className="font-cinema italic font-black uppercase text-3xl sm:text-[2.45rem] leading-none tracking-tight text-[#0B0B0B]">
                  CLEAR BRIEF OUT.
                </span>
              </div>
            </div>

            {/* Product Description with Inline Yellow Highlight */}
            <p className="text-sm sm:text-[15.5px] text-[#F5EBDD] leading-[1.65] max-w-[515px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
              Hinglish phrasing, verifies every fact with deterministic code, and keeps every
              unknown marked{' '}
              <span className="inline-block font-mono text-xs sm:text-[13px] font-bold bg-[#FFD900] text-[#0B0B0B] px-1.5 py-0.5 border border-[#0B0B0B] whitespace-nowrap">
                &ldquo;To be confirmed&rdquo;
              </span>
              .
            </p>

            {/* Primary (Yellow) & Secondary (Black w/ White Text + Flask Icon) CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/app">
                <BrutalButton variant="yellow" size="lg">
                  OPEN REVIEW STUDIO
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <Link to="/benchmarks">
                <BrutalButton variant="black" size="lg">
                  <FlaskConical className="w-4 h-4" />
                  RUN 30-TEST BENCH
                </BrutalButton>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT COLUMN — LARGE RECTANGULAR TERMINAL INTERFACE */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.05, ease: EASE }}
            className="lg:col-span-6"
          >
            <div className="bg-[#0B0B0B] border-[2.5px] border-[#FFFFFF] rounded-none shadow-[12px_12px_0_#000000] overflow-hidden">
              {/* Terminal Header */}
              <div className="bg-[#171717] px-4 py-3 border-b-2 border-[#2B2B2B] flex items-center justify-between gap-2">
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
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-[#20E879] text-[#0B0B0B] shrink-0">
                  {heroScanning ? 'SCANNING...' : 'VERIFIED LIVE'}
                </span>
              </div>

              {/* Preview Sample Switcher Strip (Connects Directly to Deterministic Engine) */}
              <div
                className="bg-[#111111] px-4 py-2 border-b border-[#262626] flex flex-wrap items-center justify-between gap-2"
                role="tablist"
                aria-label="Preview sample requests"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#F5EBDD]/65">
                  Preview ({heroPreset.sourceChannel}):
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
                        className={`font-mono text-[10.5px] font-bold px-2 py-0.5 border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FFD900] text-[#0B0B0B] border-[#FFD900]'
                            : 'bg-[#171717] text-[#F5EBDD] border-[#333333] hover:border-[#FFD900]'
                        }`}
                      >
                        {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Hinglish + PII' : 'Studio App'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Terminal Content */}
              <div className="p-5 sm:p-6 font-mono text-xs sm:text-[13px] text-[#FFFFFF] space-y-5 min-h-[308px] flex flex-col justify-between">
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
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-[#F04F8D]/20 text-[#F04F8D] border border-[#F04F8D]">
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

                    {/* Bottom Gate & Open in Studio CTA */}
                    <div className="pt-4 border-t border-[#262626] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase px-3 py-1.5 border-2 border-[#0B0B0B] ${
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
                        className="inline-flex items-center gap-1.5 bg-[#FFD900] text-[#0B0B0B] hover:bg-[#FFFFFF] font-mono text-xs font-bold px-4 py-2 border-2 border-[#0B0B0B] transition-colors"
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

        {/* 7. WIDE WARM IVORY TEAM SIGNATURE STRIP (#F5EBDD) */}
        <div className="bg-[#F5EBDD] text-[#0B0B0B] border-[3px] border-[#0B0B0B] shadow-[6px_6px_0_#000000] px-5 sm:px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-poster -skew-x-[10deg] text-xl sm:text-2xl tracking-tight leading-none text-[#0B0B0B]">
                TEAM BRaKeT
              </span>
              <span className="hidden md:inline-block w-[2px] h-6 bg-[#0B0B0B]/30" aria-hidden="true" />
              <span className="inline-flex items-center font-mono text-xs font-bold bg-[#FFD900] text-[#0B0B0B] border-2 border-[#0B0B0B] px-3 py-1">
                &lt; messy request | clear brief &gt;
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
