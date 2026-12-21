import { TerminalWindow } from '@/components/ui/TerminalWindow';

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
      className={`border-2 border-[#1C1B16] ${dark ? 'brutal-skeleton-dark' : 'brutal-skeleton'} ${className}`}
    />
  );
}

const PIPELINE_STAGE_LABELS = [
  { key: 'scan', code: '01/SCAN', desc: 'Masking PII locally + scanning EN/Hinglish fog words...' },
  { key: 'extract', code: '02/EXTRACT', desc: 'Extracting structured deliverables, dates & constraints...' },
  { key: 'verify', code: '03/VERIFY', desc: 'Running Receipt Verifier (NO RECEIPT, NO FACT)...' },
  { key: 'compile', code: '04/COMPILE', desc: 'Compiling deterministic brief & A/B/C Collapse Questions...' },
];

export function StudioReviewSkeleton({ activeStage = 1 }: { activeStage?: number }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label="Analyzing project brief">
      <TerminalWindow
        title="braket@unfog ~ pipeline --live-verify"
        tone="terminal"
        shadow="md"
        rightSlot={
          <span className="font-mono text-[10px] font-bold uppercase bg-[#F6C8CC] text-[#1C1B16] px-2 py-0.5">
            RUNNING PIPELINE
          </span>
        }
        bodyClassName="p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-xs">
          {PIPELINE_STAGE_LABELS.map((stage, idx) => {
            const done = idx < activeStage;
            const current = idx === activeStage;
            return (
              <div
                key={stage.key}
                className={`p-3 border-2 transition-all ${
                  done
                    ? 'bg-[#807245] text-[#F5F7F2] border-[#807245]'
                    : current
                      ? 'bg-[#F6C8CC] text-[#1C1B16] border-[#F6C8CC]'
                      : 'bg-[#26241E] text-[#AF8D84] border-[#3A372E]'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{stage.code}</span>
                  <span>{done ? '[✓]' : current ? '[●]' : '[ ]'}</span>
                </div>
                <p className="text-[11px] mt-1 leading-snug opacity-90">{stage.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="h-3 bg-[#26241E] border-2 border-[#4B473C] overflow-hidden">
          <div
            className="h-full bg-[#F6C8CC] transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(18, ((activeStage + 1) / 4) * 100))}%` }}
          />
        </div>
      </TerminalWindow>

      <div className="brutal-border-thick brutal-shadow bg-[#F5F7F2] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-3 flex-1">
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-8 w-48" />
            <SkeletonBlock className="h-8 w-24" />
            <SkeletonBlock className="h-8 w-40" />
          </div>
          <SkeletonBlock className="h-5 w-3/4 max-w-lg" />
        </div>
        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <SkeletonBlock className="h-14 w-24" />
          <SkeletonBlock className="h-14 w-24" />
          <SkeletonBlock className="h-14 w-24" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <TerminalWindow title="~/original_request.txt — scanning spans..." tone="white" bodyClassName="p-5 space-y-4">
            <div className="flex gap-2">
              <SkeletonBlock className="h-6 w-28" />
              <SkeletonBlock className="h-6 w-28" />
            </div>
            <div className="p-4 bg-[#E0E5DA] border-2 border-[#1C1B16] space-y-2.5">
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-5 w-11/12" />
              <SkeletonBlock className="h-5 w-4/5" />
              <SkeletonBlock className="h-5 w-2/3" />
            </div>
            <SkeletonBlock className="h-10 w-full" dark />
          </TerminalWindow>

          <TerminalWindow title="~/2_scan_signals.log" tone="cream" shadow="sm" bodyClassName="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <SkeletonBlock className="h-14 w-full" />
              <SkeletonBlock className="h-14 w-full" />
            </div>
            <SkeletonBlock className="h-12 w-full" />
          </TerminalWindow>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-9 w-28" />
            <SkeletonBlock className="h-9 w-24" />
            <SkeletonBlock className="h-9 w-32" />
            <SkeletonBlock className="h-9 w-28" />
            <SkeletonBlock className="h-9 w-32" />
          </div>

          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="brutal-border brutal-shadow-sm bg-[#F5F7F2] p-4 space-y-3 border-l-[8px] border-l-[#807245]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <SkeletonBlock className="h-6 w-24" />
                  <SkeletonBlock className="h-6 w-20" />
                  <SkeletonBlock className="h-6 w-20" />
                </div>
                <SkeletonBlock className="h-6 w-14" />
              </div>
              <SkeletonBlock className="h-6 w-2/3" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BenchmarkTableSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label="Running 30-request benchmark suite">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {['> trust', '> accuracy', '> speed', '> defense'].map((title) => (
          <TerminalWindow key={title} title={title} tone="white" bodyClassName="p-5 space-y-3">
            <SkeletonBlock className="h-12 w-28" />
            <SkeletonBlock className="h-5 w-3/4" />
            <SkeletonBlock className="h-4 w-full" />
          </TerminalWindow>
        ))}
      </div>

      <div className="brutal-border brutal-shadow bg-[#F5F7F2] p-4 space-y-3">
        <div className="flex items-center justify-between border-b-2 border-[#1C1B16] pb-3">
          <span className="font-mono text-xs font-bold uppercase">
            Running 30 Vitest Corpus Cases (EN + Hinglish + PII + Adversarial)...
          </span>
          <SkeletonBlock className="h-6 w-28" />
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="grid grid-cols-12 gap-3 items-center py-2 border-b border-[#D0D5C8]">
            <SkeletonBlock className="col-span-2 h-8" />
            <SkeletonBlock className="col-span-5 h-8" />
            <SkeletonBlock className="col-span-2 h-8" />
            <SkeletonBlock className="col-span-2 h-8" />
            <SkeletonBlock className="col-span-1 h-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoutePageSkeleton() {
  return (
    <div
      className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8"
      role="status"
      aria-label="Loading page"
    >
      <div className="flex items-stretch gap-4">
        <SkeletonBlock className="w-20 h-20 shrink-0" />
        <div className="flex-1 brutal-border brutal-shadow-sm bg-[#F5F7F2] p-4 space-y-3">
          <SkeletonBlock className="h-4 w-44" dark />
          <SkeletonBlock className="h-8 w-80 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <TerminalWindow title="braket@unfog ~ loading" tone="white" bodyClassName="p-5 space-y-3">
            <SkeletonBlock className="h-8 w-3/4" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
            <SkeletonBlock className="h-24 w-full" />
          </TerminalWindow>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <TerminalWindow key={i} title={`~/module_0${i + 1}.tsx`} tone="white" bodyClassName="p-5 space-y-3">
              <SkeletonBlock className="h-6 w-2/3" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
            </TerminalWindow>
          ))}
        </div>
      </div>
    </div>
  );
}
