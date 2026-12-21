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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10 w-full">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex-1">
          <SectionHeader
            number="09"
            path="braket@unfog:~/vitest-30"
            lead="LIVE 30-REQUEST"
            accentWord="benchmarks"
            accentColor="green"
          />
          <p className="text-sm sm:text-base text-[#D4D4D8] mt-3 max-w-3xl">
            Every metric below is computed live in your browser from the exact same 30-request
            corpus executed by{' '}
            <code className="font-mono bg-[#141418] text-[#FACC15] px-1.5 py-0.5 border border-[#32323B] rounded-[2px]">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <TerminalWindow title="> trust" tone="yellow" bodyClassName="p-5">
              <div className="font-cinema italic font-black text-6xl leading-none">
                {summary.unsupportedTotal}
              </div>
              <div className="font-display font-bold text-base mt-1.5">
                unsupported &ldquo;Confirmed&rdquo; items
              </div>
              <p className="text-xs mt-2 leading-relaxed">
                Enforced by the Receipt Verifier across all 30 requests including adversarial fake
                LLM claims.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> accuracy" tone="green" bodyClassName="p-5">
              <div className="font-cinema italic font-black text-6xl leading-none text-[#4ADE80]">
                {summary.passed}/{results.length}
              </div>
              <div className="font-display font-bold text-base mt-1.5 text-white">
                test assertions passed
              </div>
              <p className="text-xs mt-2 leading-relaxed text-[#D4D4D8]">
                Verifies Go/Hold gate decisions, Hinglish detection, PII redaction, and
                hallucination demotion.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> speed" tone="white" bodyClassName="p-5">
              <div className="font-cinema italic font-black text-6xl leading-none text-[#FACC15]">
                {summary.avgMs}ms
              </div>
              <div className="font-display font-bold text-base mt-1.5 text-white">
                avg rules-engine latency
              </div>
              <p className="text-xs mt-2 leading-relaxed text-[#D4D4D8]">
                Instant offline scan + verify + compile per request — well under the &lt;30s target.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> defense" tone="pink" bodyClassName="p-5">
              <div className="font-cinema italic font-black text-6xl leading-none">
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

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141418] border-2 border-[#2E2E36] rounded-[4px] p-3.5">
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
                  className={`font-mono text-xs font-bold px-3 py-1.5 rounded-[3px] border cursor-pointer ${
                    catFilter === key
                      ? 'bg-[#FACC15] text-[#09090B] border-[#FACC15]'
                      : 'bg-[#0D0D0F] text-[#D4D4D8] border-[#3F3F46]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs font-semibold inline-flex items-center gap-1.5 text-[#E4E4E7]">
              <ShieldCheck className="w-4 h-4 text-[#4ADE80]" />
              Showing {visibleRows.length} cases
            </span>
          </div>

          <div className="border-2 border-[#2E2E36] rounded-[4px] brutal-shadow bg-[#141418] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0D0D0F] text-[#A1A1AA] font-mono text-[11px] uppercase tracking-wider">
                  <th className="p-3.5 border-b border-[#2E2E36]">ID</th>
                  <th className="p-3.5 border-b border-[#2E2E36]">Scenario &amp; Message</th>
                  <th className="p-3.5 border-b border-[#2E2E36]">Gate</th>
                  <th className="p-3.5 border-b border-[#2E2E36]">C / U / M</th>
                  <th className="p-3.5 border-b border-[#2E2E36]">Status</th>
                  <th className="p-3.5 border-b border-[#2E2E36]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272E] text-sm">
                {visibleRows.map((row) => (
                  <tr key={row.testCase.id} className="hover:bg-[#1B1B22]">
                    <td className="p-3.5 font-mono text-xs font-bold whitespace-nowrap align-top">
                      <div className="text-white">{row.testCase.id}</div>
                      <span className="inline-block mt-1 text-[10px] px-1.5 py-0.5 bg-[#0D0D0F] text-[#A1A1AA] border border-[#3F3F46] rounded-[2px] uppercase">
                        {row.testCase.pack}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-md align-top space-y-1">
                      <div className="font-display font-bold text-sm text-white flex flex-wrap items-center gap-1.5">
                        <span>{row.testCase.name}</span>
                        {row.piiMasked > 0 ? (
                          <span className="font-mono text-[10px] bg-[#FB7185] text-[#09090B] px-1.5 py-0.5 rounded-[2px]">
                            {row.piiMasked} PII MASKED
                          </span>
                        ) : null}
                        {row.demotedCount > 0 ? (
                          <span className="font-mono text-[10px] bg-[#FACC15] text-[#09090B] px-1.5 py-0.5 rounded-[2px]">
                            {row.demotedCount} DEMOTED
                          </span>
                        ) : null}
                      </div>
                      <p className="font-mono text-[11px] text-[#A1A1AA] line-clamp-2">
                        &ldquo;{row.testCase.input}&rdquo;
                      </p>
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      <GateBadge status={row.actualGate} blockingCount={row.missingCount} size="sm" />
                    </td>
                    <td className="p-3.5 font-mono text-xs font-bold whitespace-nowrap align-top">
                      <span className="text-[#4ADE80]">{row.confirmedCount}</span> /{' '}
                      <span className="text-[#FACC15]">{row.unclearCount}</span> /{' '}
                      <span className="text-[#FB7185]">{row.missingCount}</span>
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      {row.passed ? (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#4ADE80]">
                          <CheckCircle2 className="w-4 h-4" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#FB7185]">
                          <XCircle className="w-4 h-4" /> FAIL
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 whitespace-nowrap align-top">
                      <Link
                        to={`/app?text=${encodeURIComponent(row.testCase.input)}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 bg-[#FACC15] text-[#09090B] rounded-[2px] hover:bg-white transition-colors"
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
