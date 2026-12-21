import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Play, ShieldCheck, XCircle } from 'lucide-react';
import { BENCHMARK_CORPUS_30, type BenchmarkCase } from '@/engine/benchmarkCorpus';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { findExactReceiptSpan } from '@/engine/verifier';
import { GateBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { BenchmarkTableSkeleton } from '@/components/ui/BrutalSkeleton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

interface BenchmarkRowResult {
  testCase: BenchmarkCase;
  passed: boolean;
  unsupportedConfirmed: number;
  actualGate: 'GO' | 'HOLD';
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  demotedCount: number;
  piiMasked: number;
  ms: number;
}

function executeCorpus(): BenchmarkRowResult[] {
  return BENCHMARK_CORPUS_30.map((tc) => {
    const review = reviewBriefDeterministic(tc.input, {
      pack: tc.pack,
      piiMaskEnabled: true,
      extraCandidates: tc.injectedHallucinations,
    });

    let unsupportedConfirmed = 0;
    for (const item of review.items) {
      if (item.label === 'CONFIRMED') {
        const span = findExactReceiptSpan(item.quote, review.scan.maskedText);
        if (!span) unsupportedConfirmed += 1;
      }
    }

    const demotedCount = review.auditLog.filter((a) => a.demoted).length;
    const gateOk = review.gate.status === tc.expectedGate;
    const hinglishOk = tc.expectHinglish ? review.scan.hasHinglish : true;
    const piiOk =
      tc.expectPiiCount !== undefined
        ? review.scan.redactions.length === tc.expectPiiCount
        : true;
    const hallucinationsCaught = (tc.injectedHallucinations ?? []).every((fake) => {
      const m = review.items.find((i) => i.id === fake.id);
      return !m || m.label !== 'CONFIRMED';
    });

    return {
      testCase: tc,
      passed:
        unsupportedConfirmed === 0 && gateOk && hinglishOk && piiOk && hallucinationsCaught,
      unsupportedConfirmed,
      actualGate: review.gate.status,
      confirmedCount: review.gate.confirmedCount,
      unclearCount: review.gate.unclearCount,
      missingCount: review.gate.missingCount,
      demotedCount,
      piiMasked: review.scan.redactions.length,
      ms: review.processingMs,
    };
  });
}

export function BenchmarksPage() {
  const [runCounter, setRunCounter] = useState(1);
  const [isRerunning, setIsRerunning] = useState(false);
  const [catFilter, setCatFilter] = useState<'all' | BenchmarkCase['category']>('all');

  const handleRerun = () => {
    setIsRerunning(true);
    window.setTimeout(() => {
      setRunCounter((c) => c + 1);
      setIsRerunning(false);
    }, 420);
  };

  const results = useMemo(() => {
    void runCounter;
    return executeCorpus();
  }, [runCounter]);

  const summary = useMemo(() => {
    const passed = results.filter((r) => r.passed).length;
    const unsupportedTotal = results.reduce((acc, r) => acc + r.unsupportedConfirmed, 0);
    const totalDemoted = results.reduce((acc, r) => acc + r.demotedCount, 0);
    const totalPii = results.reduce((acc, r) => acc + r.piiMasked, 0);
    const avgMs =
      Math.round((results.reduce((acc, r) => acc + r.ms, 0) / Math.max(results.length, 1)) * 10) /
      10;
    return { passed, unsupportedTotal, totalDemoted, totalPii, avgMs };
  }, [results]);

  const visibleRows = useMemo(() => {
    if (catFilter === 'all') return results;
    return results.filter((r) => r.testCase.category === catFilter);
  }, [results, catFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex-1">
          <SectionHeader
            number="09"
            path="braket@unfog:~/vitest-30"
            lead="LIVE 30-REQUEST"
            accentWord="benchmarks"
            accentColor="green"
          />
          <p className="text-sm sm:text-base text-[#2D2B22] mt-3 max-w-3xl font-medium">
            Every metric below is computed live in your browser from the exact same 30-request
            corpus executed by{' '}
            <code className="font-mono bg-[#F5F7F2] px-1.5 py-0.5 border border-[#1C1B16]">
              npm test
            </code>{' '}
            (Vitest) — zero fabricated numbers.
          </p>
        </div>

        <BrutalButton variant="yellow" size="md" onClick={handleRerun} disabled={isRerunning}>
          <Play className="w-4 h-4" />
          {isRerunning ? 'Running 30 Tests...' : 'Re-Run 30 Tests Live'}
        </BrutalButton>
      </div>

      {isRerunning ? (
        <BenchmarkTableSkeleton />
      ) : (
        <>
          {/* Live Computed Metric Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <TerminalWindow title="> trust" tone="green" bodyClassName="p-5">
              <div className="font-cinema font-black text-6xl leading-none">
                {summary.unsupportedTotal}
              </div>
              <div className="font-display font-bold text-base mt-1.5">
                unsupported &ldquo;Confirmed&rdquo; items
              </div>
              <p className="text-xs mt-2 leading-relaxed text-[#E0E5DA]">
                Enforced by the Receipt Verifier across all 30 requests including adversarial fake
                LLM claims.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> accuracy" tone="white" bodyClassName="p-5">
              <div className="font-cinema font-black text-6xl leading-none">
                {summary.passed}/{results.length}
              </div>
              <div className="font-display font-bold text-base mt-1.5">test assertions passed</div>
              <p className="text-xs mt-2 leading-relaxed text-[#3B382D]">
                Verifies Go/Hold gate decisions, Hinglish detection, PII redaction, and
                hallucination demotion.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> speed" tone="orange" bodyClassName="p-5">
              <div className="font-cinema font-black text-6xl leading-none">{summary.avgMs}ms</div>
              <div className="font-display font-bold text-base mt-1.5">
                avg rules-engine latency
              </div>
              <p className="text-xs mt-2 leading-relaxed">
                Instant offline scan + verify + compile per request — well under the &lt;30s target.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> defense" tone="pink" bodyClassName="p-5">
              <div className="font-cinema font-black text-6xl leading-none">
                {summary.totalDemoted} / {summary.totalPii}
              </div>
              <div className="font-display font-bold text-base mt-1.5">
                demoted claims / PII masked
              </div>
              <p className="text-xs mt-2 leading-relaxed">
                Hallucinated/foggy AI claims demoted &amp; emails/phones/UPIs scrubbed in browser.
              </p>
            </TerminalWindow>
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5F7F2] brutal-border p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'All (30)'],
                  ['english-foggy', 'English Foggy'],
                  ['hinglish', 'Hinglish'],
                  ['pii-privacy', 'PII Privacy'],
                  ['well-scoped', 'Well-Scoped (GO)'],
                  ['adversarial', 'Adversarial AI'],
                ] as ['all' | BenchmarkCase['category'], string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCatFilter(key)}
                  className={`font-mono text-xs font-bold px-3 py-1.5 border-2 border-[#1C1B16] cursor-pointer ${
                    catFilter === key ? 'bg-[#1C1B16] text-[#F6C8CC]' : 'bg-[#E0E5DA]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs font-semibold inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#807245]" />
              Showing {visibleRows.length} cases
            </span>
          </div>

          {/* Results Table */}
          <div className="brutal-border brutal-shadow bg-[#F5F7F2] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1C1B16] text-[#E0E5DA] font-mono text-[11px] uppercase tracking-wider">
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">ID</th>
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">Scenario &amp; Message</th>
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">Gate</th>
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">C / U / M</th>
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">Status</th>
                  <th className="p-3.5 border-b-2 border-[#1C1B16]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1C1B16] text-sm">
                {visibleRows.map((row) => (
                  <tr key={row.testCase.id} className="hover:bg-[#E0E5DA]/70">
                    <td className="p-3.5 font-mono text-xs font-bold whitespace-nowrap align-top">
                      <div>{row.testCase.id}</div>
                      <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 bg-[#E0E5DA] border border-[#1C1B16] uppercase">
                        {row.testCase.pack}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-md align-top space-y-1">
                      <div className="font-display font-bold text-sm flex flex-wrap items-center gap-1.5">
                        <span>{row.testCase.name}</span>
                        {row.piiMasked > 0 ? (
                          <span className="font-mono text-[10px] bg-[#F6C8CC] px-1.5 py-0.5 border border-[#1C1B16]">
                            {row.piiMasked} PII MASKED
                          </span>
                        ) : null}
                        {row.demotedCount > 0 ? (
                          <span className="font-mono text-[10px] bg-[#1C1B16] text-[#F6C8CC] px-1.5 py-0.5 border border-[#1C1B16]">
                            {row.demotedCount} DEMOTED
                          </span>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] text-[#524E42] line-clamp-2">
                        &ldquo;{row.testCase.input}&rdquo;
                      </p>
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      <GateBadge status={row.actualGate} blockingCount={row.missingCount} size="sm" />
                    </td>
                    <td className="p-3.5 font-mono text-xs font-bold whitespace-nowrap align-top">
                      <span className="text-[#807245]">{row.confirmedCount}</span> /{' '}
                      <span className="text-[#AF8D84]">{row.unclearCount}</span> /{' '}
                      <span className="text-[#1C1B16]">{row.missingCount}</span>
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      {row.passed ? (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#807245]">
                          <CheckCircle2 className="w-4 h-4" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#AF8D84]">
                          <XCircle className="w-4 h-4" /> FAIL
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      <Link
                        to={`/app?text=${encodeURIComponent(row.testCase.input)}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 bg-[#F6C8CC] border-2 border-[#1C1B16] hover:bg-[#807245] hover:text-[#F5F7F2] transition-colors"
                      >
                        Inspect
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
