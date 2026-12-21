import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CloudOff,
  Database,
  FlaskConical,
  Sparkles,
  Zap,
} from 'lucide-react';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

export function LandingPage() {
  return (
    <section className="relative flex-1 flex flex-col justify-between overflow-hidden bg-[#0E0E10] min-h-[calc(100vh-94px)]">
      {/* SUPPLIED BACKGROUND IMAGE (Moon + Foggy Alpine Mountain Peak + Yellow Diagonal Beam) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none select-none"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />

      {/* Very light localized vignette only behind left body text so moon & peaks stay 100% vivid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(92deg, rgba(14,14,16,0.22) 0%, rgba(14,14,16,0.06) 40%, rgba(14,14,16,0) 62%)',
        }}
        aria-hidden="true"
      />

      {/* POSTER FRAME CONTAINER — Full Wide Frame Matching Reference Margins */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-7 pt-4 pb-3.5 flex-1 flex flex-col justify-between gap-3">
        {/* MAIN HERO STAGE WITH 4 VIEWFINDER CORNER BRACKETS */}
        <div className="relative flex-1 flex items-center px-3 sm:px-6 py-2">
          {/* Top-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Sits Over Yellow Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />
          {/* Bottom-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 left-0 w-6 h-6 border-b-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Bottom-Right White Corner Bracket (Sits Over Right Dark Mountain Peak) */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 right-0 w-6 h-6 border-b-2 border-r-2 border-[#ECECEC]"
            aria-hidden="true"
          />

          {/* TWO-COLUMN DITTO REFERENCE GRID — Top-Aligned Terminal Against UnFOG Cap-Line */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-6 flex flex-col items-start">
              {/* Eyebrow Lines (Exact Text & Placement Inside Top-Left Bracket) */}
              <div className="font-mono text-[12.5px] sm:text-[13.5px] leading-[1.35] pl-1 mb-2">
                <div className="text-[#F09A24] font-semibold">Fig. 01 / Brief-Ready</div>
                <div className="text-[#D4D4DC]">Deterministic Receipt Verifier</div>
              </div>

              {/* Giant Condensed White "Un" (Anton) + Squared Heavy Yellow "FOG" (Russo One) */}
              <div>
                <h1 className="sr-only">UnFOG — From Fuzzy Requests to Confirmed Briefs.</h1>
                <UnfogLogo size="hero" />
              </div>

              {/* Slanted Solid Yellow Banner: FROM FUZZY REQUESTS / TO CONFIRMED BRIEFS. */}
              <div className="mt-2">
                <div className="inline-block -rotate-[1.5deg] bg-[#FFD400] px-4 sm:px-5 py-2 shadow-[8px_8px_0_#0B0B0B]">
                  <p className="font-banner italic font-black uppercase text-[1.12rem] sm:text-[1.42rem] xl:text-[1.56rem] leading-[1.1] tracking-[-0.015em] text-[#0B0B0B]">
                    FROM FUZZY REQUESTS
                    <br />
                    TO CONFIRMED BRIEFS.
                  </p>
                </div>
              </div>

              {/* Body Copy (Inter) with Inline Yellow "To be confirmed" Highlight */}
              <p className="font-sans text-[14px] sm:text-[15.2px] text-[#ECECF0] leading-[1.48] max-w-[475px] mt-4 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                A project-brief reviewer that quotes the client verbatim, flags foggy English &amp;
                Hinglish phrasing, verifies every fact with deterministic code, and keeps every
                unknown marked{' '}
                <span className="inline-block font-sans font-bold text-[13.5px] sm:text-[14.5px] bg-[#FFD400] text-[#0B0B0B] px-1.5 py-[1px] leading-[1.28] whitespace-nowrap">
                  &ldquo;To be confirmed&rdquo;
                </span>
                .
              </p>

              {/* Two Action Buttons: Yellow OPEN REVIEW STUDIO -> + White RUN 30-TEST BENCH */}
              <div className="flex flex-wrap items-center gap-3.5 mt-5">
                <Link
                  to="/app"
                  className="inline-flex items-center justify-center gap-3 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-cinema font-bold text-[16.5px] sm:text-[17.5px] uppercase tracking-[0.035em] px-6 h-[48px] rounded-[2px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                >
                  <span>OPEN REVIEW STUDIO</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                <Link
                  to="/benchmarks"
                  className="inline-flex items-center justify-center gap-2.5 bg-[#F4F4F5] hover:bg-[#FFFFFF] text-[#0B0B0B] font-cinema font-bold text-[16.5px] sm:text-[17.5px] uppercase tracking-[0.035em] px-6 h-[48px] rounded-[2px] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] brutal-press-sm"
                >
                  <FlaskConical className="w-4 h-4 stroke-[2.3]" />
                  <span>RUN 30-TEST BENCH</span>
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN — DITTO DARK TERMINAL PANEL (Top-Aligned With UnFOG Wordmark) */}
            <div className="lg:col-span-6 lg:mt-9">
              <div className="bg-[#17171A] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[12px_12px_0_#111113] overflow-hidden">
                {/* Terminal Titlebar */}
                <div className="bg-[#151518] px-5 py-3 border-b border-[#34343A] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
                      <span className="w-3 h-3 rounded-full bg-[#E45865]" />
                      <span className="w-3 h-3 rounded-full bg-[#F2C94C]" />
                      <span className="w-3 h-3 rounded-full bg-[#38D97A]" />
                    </div>
                    <span className="font-mono text-[13px] text-[#ECECEF] truncate">
                      braket@unfog:~ review
                    </span>
                  </div>

                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-[4px] bg-[#28C76F] text-[#0B0B0B] shrink-0">
                    VERIFIED LIVE
                  </span>
                </div>

                {/* Terminal Content */}
                <div className="px-5 sm:px-6 py-5 font-mono text-[12.5px] sm:text-[13.5px] text-[#EAEAEA] space-y-4">
                  {/* Command 1 */}
                  <div className="space-y-1.5">
                    <div className="text-[#4AE38C] font-semibold">&gt; cat request.txt</div>
                    <p className="text-[#EAEAEA] leading-[1.55] pl-0.5">
                      &ldquo;need a modern website for my bakery ASAP. Home, Menu,
                      <br className="hidden sm:inline" /> Contact pages. I&rsquo;ll send the
                      photos.&rdquo;
                    </p>
                  </div>

                  {/* Command 2 */}
                  <div className="space-y-2.5 pt-1">
                    <div className="text-[#4AE38C] font-semibold">
                      &gt; unfog review --verify-receipt
                    </div>

                    <div className="space-y-1.5 text-[12px] sm:text-[13px]">
                      <div className="grid grid-cols-[92px_26px_1fr] gap-2 items-baseline">
                        <span className="font-bold text-[#4AE38C]">CONFIRMED</span>
                        <span className="font-bold text-[#FFFFFF]">3</span>
                        <span className="text-[#ECECEF] truncate">
                          &ldquo;website for my bakery&rdquo;, &ldquo;Home, Menu, Contact&rdquo;
                        </span>
                      </div>

                      <div className="grid grid-cols-[92px_26px_1fr] gap-2 items-baseline">
                        <span className="font-bold text-[#F5C400]">UNCLEAR</span>
                        <span className="font-bold text-[#FFFFFF]">2</span>
                        <span className="text-[#ECECEF] truncate">
                          &ldquo;modern&rdquo;, &ldquo;ASAP&rdquo;
                        </span>
                      </div>

                      <div className="grid grid-cols-[92px_26px_1fr] gap-2 items-baseline">
                        <span className="font-bold text-[#E86F7C]">MISSING</span>
                        <span className="font-bold text-[#FFFFFF]">7</span>
                        <span className="text-[#C4C4CA] truncate">
                          &ldquo;interactive&rdquo;, &ldquo;copywriting&rdquo;, &ldquo;visual&rdquo;,
                          ...
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Gate Pill + Glowing Green Block Cursor + Open in Studio Button */}
                  <div className="pt-3.5 border-t border-[#2A2A30] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-2 bg-[#EC6B88] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[5px] px-3.5 py-2 font-mono text-[11.5px] sm:text-[12px] font-bold uppercase shadow-[2px_2px_0_#000000]">
                        <CheckCircle2 className="w-4 h-4 stroke-[2.2] shrink-0" />
                        GATE: HOLD (6 BLOCKING)
                      </span>
                      <span
                        className="inline-block w-2.5 h-7 bg-[#4CE88A] shadow-[0_0_10px_rgba(76,232,138,0.65)] animate-terminal-blink"
                        aria-hidden="true"
                      />
                    </div>

                    <Link
                      to="/app?preset=bakery-classic"
                      className="inline-flex items-center gap-2 bg-[#FFD400] hover:bg-[#FFE033] text-[#0B0B0B] font-sans font-bold text-[13.5px] sm:text-[14px] px-5 py-2 rounded-[6px] border-2 border-[#0B0B0B] shadow-[3px_3px_0_#000000] transition-colors"
                    >
                      <span>Open in Studio</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.3]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM CREAM-IVORY SIGNATURE BAR — TEAM ⟨Bra|Ket⟩ */}
        <div className="mx-3 sm:mx-6 bg-[#F2ECE1] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[2px] shadow-[6px_6px_0_#0B0B0B] px-5 sm:px-7 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Team Name: TEAM ⟨Bra|Ket⟩ */}
            <span className="inline-flex items-baseline gap-2 font-banner italic font-black text-[1.18rem] sm:text-[1.36rem] tracking-[0.02em] leading-none text-[#0B0B0B]">
              <span>TEAM</span>
              <span className="inline-flex items-baseline">
                <span className="not-italic inline-block -skew-x-[10deg] font-mono font-extrabold pr-[1px]">
                  ⟨
                </span>
                <span>Bra|Ket</span>
                <span className="not-italic inline-block -skew-x-[10deg] font-mono font-extrabold pl-[1px]">
                  ⟩
                </span>
              </span>
            </span>

            <span className="hidden lg:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/45" aria-hidden="true" />

            {/* Yellow Pill: messy request | clear brief */}
            <span className="inline-flex items-center gap-2 font-mono text-[11.5px] sm:text-xs font-bold bg-[#FFD400] text-[#0B0B0B] border-[1.5px] border-[#0B0B0B] rounded-[5px] px-3.5 py-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>messy request | clear brief</span>
            </span>

            <span className="hidden lg:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/45" aria-hidden="true" />

            {/* PII MASKED */}
            <span className="inline-flex items-center gap-2 font-cinema font-bold text-[15px] uppercase tracking-[0.04em] text-[#0B0B0B]">
              <Zap className="w-4 h-4 stroke-[2.2]" />
              <span>PII MASKED</span>
            </span>

            <span className="hidden sm:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/25" aria-hidden="true" />

            {/* ZERO DB */}
            <span className="inline-flex items-center gap-2 font-cinema font-bold text-[15px] uppercase tracking-[0.04em] text-[#0B0B0B]">
              <Database className="w-4 h-4 stroke-[2.2]" />
              <span>ZERO DB</span>
            </span>

            <span className="hidden sm:inline-block w-[1.5px] h-6 bg-[#0B0B0B]/25" aria-hidden="true" />

            {/* OFFLINE READY */}
            <span className="inline-flex items-center gap-2 font-cinema font-bold text-[15px] uppercase tracking-[0.04em] text-[#0B0B0B]">
              <CloudOff className="w-4 h-4 stroke-[2.2]" />
              <span>OFFLINE READY</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
