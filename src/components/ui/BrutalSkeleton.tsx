import type { ReactNode } from 'react';
import { Check, Loader } from 'lucide-react';

export function SkeletonBlock({
  className = '',
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[5px] border border-[#0B0B0B] ${
        dark ? 'brutal-skeleton-dark' : 'brutal-skeleton'
      } ${className}`}
    />
  );
}

function DotsHeader({ title, rightSlot }: { title?: string; rightSlot?: ReactNode }) {
  return (
    <div className="bg-[#161619] px-4 py-2.5 border-b-2 border-[#0B0B0B] flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="w-2.5 h-2.5 rounded-full bg-[#E45865]" aria-hidden="true" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#F2C94C]" aria-hidden="true" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" aria-hidden="true" />
        {title ? (
          <span className="font-mono text-xs text-[#ECECEF] ml-2 truncate">{title}</span>
        ) : null}
      </div>
      {rightSlot}
    </div>
  );
}

const PIPELINE_STAGE_LABELS = [
  { key: 'scan', code: '01 / SCAN' },
  { key: 'extract', code: '02 / EXTRACT' },
  { key: 'verify', code: '03 / VERIFY' },
  { key: 'compile', code: '04 / COMPILE' },
];

/**
 * SKELETON 02 — REVIEW PIPELINE PROCESSING
 * Matches top-right panel of reference image 1:1.
 */
export function StudioReviewSkeleton({ activeStage = 2 }: { activeStage?: number }) {
  const progressPct = Math.min(100, Math.max(22, ((activeStage + 0.65) / 4) * 100));

  return (
    <div
      className="space-y-5 smooth-panel-enter"
      role="status"
      aria-live="polite"
      aria-label="Analyzing project brief"
    >
      {/* Top Dark Pipeline Terminal: braket@unfog:~ pipeline --live-verify */}
      <div className="bg-[#161619] text-[#FFFFFF] border-[2.5px] border-[#ECE7DC] rounded-[12px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden">
        <div className="bg-[#121215] px-4 py-2.5 border-b border-[#323238] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E45865]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#F2C94C]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
            <span className="font-mono text-xs sm:text-[13px] text-[#ECECEF] ml-2">
              braket@unfog:~ pipeline --live-verify
            </span>
          </div>
          <span className="font-mono text-[10.5px] font-bold uppercase bg-[#F7C2CC] text-[#0B0B0B] px-3 py-1 rounded-[5px] border border-[#0B0B0B]">
            RUNNING PIPELINE
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PIPELINE_STAGE_LABELS.map((stage, idx) => {
              const done = idx < activeStage;
              const current = idx === activeStage;

              if (done) {
                return (
                  <div
                    key={stage.key}
                    className="rounded-[8px] p-3.5 bg-[#7E6F3E] text-[#FFFFFF] border-2 border-[#A3935C] transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-cinema font-extrabold text-[15px] tracking-[0.04em]">
                        {stage.code}
                      </span>
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#3CD07A] text-[#0B0B0B] border border-[#0B0B0B] shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    </div>
                    <div className="h-2 w-4/5 rounded-full bg-[#F3EDE2]/85 mt-3.5" />
                  </div>
                );
              }

              if (current) {
                return (
                  <div
                    key={stage.key}
                    className="rounded-[8px] p-3.5 bg-[#F7C2CC] text-[#0B0B0B] border-2 border-[#FFFFFF] shadow-[0_0_16px_rgba(247,194,204,0.22)] transition-all duration-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-cinema font-extrabold text-[15px] tracking-[0.04em]">
                        {stage.code}
                      </span>
                      <Loader className="w-4 h-4 stroke-[2.5] animate-spin shrink-0" />
                    </div>
                    <div className="h-2 w-3/4 rounded-full bg-[#18181B]/75 mt-3.5" />
                  </div>
                );
              }

              return (
                <div
                  key={stage.key}
                  className="rounded-[8px] p-3.5 bg-[#1D1D22] text-[#A1A1AA] border-2 border-[#34343C] transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-cinema font-extrabold text-[15px] tracking-[0.04em]">
                      {stage.code}
                    </span>
                    <span className="inline-block w-4 h-4 rounded-full border-2 border-[#71717A] shrink-0" />
                  </div>
                  <div className="h-2 w-3/4 rounded-full bg-[#34343C] mt-3.5" />
                </div>
              );
            })}
          </div>

          {/* Smooth Pink Progress Bar */}
          <div className="h-2.5 bg-[#26262C] rounded-full border border-[#3A3A44] overflow-hidden">
            <div
              className="h-full bg-[#F7C2CC] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Middle Cream Gate Summary Skeleton Strip */}
      <div className="bg-[#F3EDE2] border-2 border-[#0B0B0B] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <SkeletonBlock className="h-4 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-96 max-w-full" />
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <SkeletonBlock className="h-10 w-16 rounded-[6px]" />
          <SkeletonBlock className="h-10 w-16 rounded-[6px]" />
          <SkeletonBlock className="h-10 w-16 rounded-[6px]" />
        </div>
      </div>

      {/* Bottom 2-Column Split: Left Request Scanner + Right Finding Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Terminal Card */}
        <div className="lg:col-span-5 bg-[#F3EDE2] border-[2.5px] border-[#ECE7DC] ring-1 ring-[#0B0B0B] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden">
          <DotsHeader />
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex gap-2">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-4 w-24" />
            </div>
            <div className="p-3.5 bg-[#E4DFD3] rounded-[6px] border border-[#0B0B0B]/40 space-y-2.5">
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-11/12" />
              <SkeletonBlock className="h-3.5 w-4/5" />
              <SkeletonBlock className="h-3.5 w-2/3" />
            </div>
            <SkeletonBlock className="h-7 w-full rounded-[6px]" dark />
          </div>
        </div>

        {/* Right Finding Cards */}
        <div className="lg:col-span-7 space-y-4">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="bg-[#F3EDE2] border-[2.5px] border-[#ECE7DC] ring-1 ring-[#0B0B0B] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden"
            >
              {idx === 0 ? <DotsHeader /> : null}
              <div className="p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <SkeletonBlock className="h-4 w-16" />
                    <SkeletonBlock className="h-4 w-16" />
                  </div>
                  <SkeletonBlock className="h-4 w-12" />
                </div>
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * SKELETON 03 — BENCHMARK EXECUTION
 * Matches bottom wide panel of reference image 1:1.
 */
export function BenchmarkTableSkeleton() {
  return (
    <div
      className="space-y-5 smooth-panel-enter"
      role="status"
      aria-live="polite"
      aria-label="Running 30-request benchmark suite"
    >
      {/* 4 KPI Terminal Cards: ~/truth, ~/accuracy, ~/speed, ~/defense */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {['~/truth', '~/accuracy', '~/speed', '~/defense'].map((title) => (
          <div
            key={title}
            className="bg-[#F3EDE2] border-[2px] border-[#ECE7DC] ring-1 ring-[#0B0B0B] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden"
          >
            <DotsHeader title={title} />
            <div className="p-4 sm:p-5 space-y-2.5">
              <SkeletonBlock className="h-9 w-24 rounded-[6px]" />
              <SkeletonBlock className="h-3.5 w-3/4" />
              <SkeletonBlock className="h-3.5 w-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Cream Status Bar with Animated Yellow Hazard-Striped Progress Track */}
      <div className="bg-[#F3EDE2] text-[#0B0B0B] border-2 border-[#0B0B0B] rounded-[8px] shadow-[6px_6px_0_#0B0B0B] px-4 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <span className="font-cinema font-bold text-[14.5px] uppercase tracking-[0.04em] text-[#0B0B0B]">
          RUNNING 30-REQUEST CORPUS CASES (EN + HINGLISH + PII + ADVERSARIAL)...
        </span>
        <div className="w-full md:w-[44%] h-5 bg-[#161619] rounded-[4px] border-[1.5px] border-[#0B0B0B] p-[2px] overflow-hidden shrink-0">
          <div className="w-[64%] h-full rounded-[2px] hazard-progress-yellow" />
        </div>
      </div>

      {/* Rounded Cream Table Skeleton with Real Column Headers */}
      <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden">
        <div className="bg-[#161619] text-[#ECECEF] font-cinema font-bold text-[13.5px] uppercase tracking-[0.06em] grid grid-cols-12 gap-3 px-4 py-3 border-b-2 border-[#0B0B0B]">
          <div className="col-span-1">ID</div>
          <div className="col-span-5">SCENARIO &amp; MESSAGE</div>
          <div className="col-span-2">GATE</div>
          <div className="col-span-2">C / U / M</div>
          <div className="col-span-1">STATUS</div>
          <div className="col-span-1 text-right">ACTION</div>
        </div>

        <div className="divide-y divide-[#0B0B0B]/15">
          {[0, 1, 2, 3, 4].map((rowIdx) => (
            <div
              key={rowIdx}
              className="grid grid-cols-12 gap-3 items-center px-4 py-3"
            >
              <div className="col-span-1">
                <div className="w-8 h-4 rounded-[4px] bg-[#6B6B73] border border-[#0B0B0B]/40" />
              </div>
              <div className="col-span-5">
                <SkeletonBlock className="h-4 w-11/12" />
              </div>
              <div className="col-span-2">
                <SkeletonBlock className="h-4 w-28 max-w-full" />
              </div>
              <div className="col-span-2 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-[3px] bg-[#3F3F46] border border-[#0B0B0B]/50" />
                <span className="w-4 h-4 rounded-[3px] bg-[#3F3F46] border border-[#0B0B0B]/50" />
                <span className="w-4 h-4 rounded-[3px] bg-[#3F3F46] border border-[#0B0B0B]/50" />
              </div>
              <div className="col-span-1">
                <div className="h-4 w-16 max-w-full rounded-[4px] bg-[#27272A]" />
              </div>
              <div className="col-span-1 flex justify-end">
                <SkeletonBlock className="h-4 w-16 max-w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * SKELETON 01 — INITIAL APPLICATION LOADING
 * Matches top-left panel of reference image 1:1 over /hero-backdrop.jpg so route transitions never flash black.
 */
export function RoutePageSkeleton() {
  return (
    <section
      className="relative flex-1 min-h-[calc(100vh-94px)] bg-[#0E0E10] overflow-hidden"
      role="status"
      aria-label="Loading page"
    >
      {/* Keep exact same backdrop pinned during route chunk loading so zero flicker occurs */}
      <div
        className="fixed inset-0 top-[94px] bg-cover bg-center bg-no-repeat pointer-events-none select-none z-0"
        style={{ backgroundImage: 'url(/hero-backdrop.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 top-[94px] pointer-events-none z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,14,16,0.16) 0%, rgba(14,14,16,0.22) 65%, rgba(14,14,16,0.68) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-7 py-8 space-y-7 smooth-panel-enter">
        <div className="px-2 sm:px-5 space-y-7">
          {/* Top Header Banner Row: Dark Square Tile + Wide Cream Header Box */}
          <div className="flex items-stretch gap-4">
            <SkeletonBlock className="w-20 h-20 rounded-[10px] border-2 border-[#ECE7DC] shadow-[6px_6px_0_#0B0B0B] shrink-0" />
            <div className="flex-1 bg-[#F3EDE2] rounded-[10px] border-[2.5px] border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] px-5 py-4 flex flex-col justify-center gap-2.5">
              <SkeletonBlock className="h-4 w-52 max-w-full" dark />
              <SkeletonBlock className="h-7 w-80 max-w-full" />
            </div>
          </div>

          {/* 2-Column Main Grid: Large Left Terminal + 2x2 Right Terminal Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Large Left Terminal Window */}
            <div className="lg:col-span-6 bg-[#F3EDE2] border-[2.5px] border-[#ECE7DC] ring-1 ring-[#0B0B0B] rounded-[12px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex flex-col">
              <DotsHeader />
              <div className="p-5 sm:p-6 space-y-3.5 flex-1 flex flex-col">
                <SkeletonBlock className="h-7 w-3/4 rounded-[6px]" />
                <SkeletonBlock className="h-3.5 w-full" />
                <SkeletonBlock className="flex-1 min-h-[175px] w-full rounded-[8px]" />
              </div>
            </div>

            {/* 2x2 Right Compact Terminal Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-[#F3EDE2] border-[2px] border-[#ECE7DC] ring-1 ring-[#0B0B0B] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden flex flex-col"
                >
                  <DotsHeader />
                  <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-center">
                    <SkeletonBlock className="h-5 w-3/4" />
                    <SkeletonBlock className="h-3.5 w-full" />
                    <SkeletonBlock className="h-3.5 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
