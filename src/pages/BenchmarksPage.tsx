import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CheckCircle2, Play, Search, XCircle } from 'lucide-react';
import { BENCHMARK_CORPUS_30, type BenchmarkCase } from '@/engine/benchmarkCorpus';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { findExactReceiptSpan } from '@/engine/verifier';
import { BenchmarkTableSkeleton } from '@/components/ui/BrutalSkeleton';

interface BenchmarkRowResult {
  indexNum: string;
  testCase: BenchmarkCase;
  passed: boolean;
  unsupportedConfirmed: number;
  actualGate: 'GO' | 'HOLD';
  blockingCount: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  demotedCount: number;
  piiMasked: number;
  ms: number;
}

function executeCorpus(): BenchmarkRowResult[] {
  return BENCHMARK_CORPUS_30.map((tc, idx) => {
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
      indexNum: String(idx + 1).padStart(2, '0'),
      testCase: tc,
      passed:
        unsupportedConfirmed === 0 && gateOk && hinglishOk && piiOk && hallucinationsCaught,
      unsupportedConfirmed,
      actualGate: review.gate.status,
      blockingCount: review.gate.blockingCount,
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
  const [searchQuery, setSearchQuery] = useState('');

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
    const rawAvg = results.reduce((acc, r) => acc + r.ms, 0) / Math.max(results.length, 1);
    const avgMs = Math.max(1, Math.round(rawAvg * 10) / 10);
    return { passed, unsupportedTotal, totalDemoted, totalPii, avgMs };
  }, [results]);

  const categoryCounts = useMemo(() => {
    const counts: Record<BenchmarkCase['category'], number> = {
      'english-foggy': 0,
      hinglish: 0,
      'pii-privacy': 0,
      'well-scoped': 0,
      adversarial: 0,
    };
    for (const r of results) {
      counts[r.testCase.category] += 1;
    }
    return counts;
  }, [results]);

  const visibleRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return results.filter((r) => {
      if (catFilter !== 'all' && r.testCase.category !== catFilter) return false;
      if (!q) return true;
      return (
        r.indexNum.includes(q) ||
        r.testCase.id.toLowerCase().includes(q) ||
        r.testCase.name.toLowerCase().includes(q) ||
        r.testCase.input.toLowerCase().includes(q)
      );
    });
  }, [results, catFilter, searchQuery]);

  const filterButtons: { key: 'all' | BenchmarkCase['category']; label: string }[] = [
    { key: 'all', label: `ALL (${results.length})` },
    { key: 'english-foggy', label: `English (${categoryCounts['english-foggy']})` },
    { key: 'hinglish', label: `Hinglish (${categoryCounts.hinglish})` },
    { key: 'pii-privacy', label: `PII Privacy (${categoryCounts['pii-privacy']})` },
    { key: 'well-scoped', label: `Well-Scoped (${categoryCounts['well-scoped']})` },
    { key: 'adversarial', label: `Adversarial AI (${categoryCounts.adversarial})` },
  ];

  return (
    <section className="relative flex-1 min-h-[calc(100vh-94px)] bg-[#0E0E10] overflow-x-hidden">
      {/* FIXED SUPPLIED BACKGROUND IMAGE (Moon + Alpine Mountains + Yellow Diagonal Beam) */}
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

      {/* MAIN POSTER CONTAINER */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-7 pt-4 pb-10">
        <div className="relative px-2 sm:px-5 pt-2 space-y-5">
          {/* Top-Left Yellow Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#FFD400]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Over Yellow Diagonal Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />

          {/* HEADER BLOCK — Exact 1:1 Reference Layout */}
          <div className="space-y-2.5">
            {/* Eyebrow */}
            <div className="font-mono text-[12px] sm:text-[13px] leading-[1.35] pl-1">
              <div className="text-[#FFD400] font-semibold uppercase tracking-wider">
                FIG. 04 // 30-TEST BENCH
              </div>
              <div className="text-[#D8D8E0]">Deterministic Reliability Evaluation</div>
            </div>

            {/* Giant Title: LIVE 30-REQUEST + Yellow Block "benchmarks" */}
            <h1 className="flex flex-wrap items-center gap-3.5 sm:gap-4 pt-0.5 select-none">
              <span
                className="font-un inline-block -skew-x-[10deg] text-[2.6rem] sm:text-[3.6rem] lg:text-[4.15rem] leading-[0.92] tracking-[0.01em] text-[#FFFFFF]"
                style={{
                  WebkitTextStroke: '1.8px #0B0B0B',
                  paintOrder: 'stroke fill',
                  textShadow: '5px 5px 0px #0B0B0B',
                }}
              >
                LIVE 30-REQUEST
              </span>
              <span className="inline-block -skew-x-[10deg] bg-[#FFD400] px-4 sm:px-5 py-1 shadow-[6px_6px_0_#0B0B0B] border-[1.5px] border-[#0B0B0B]">
                <span className="inline-block skew-x-[10deg] font-sans italic font-medium text-[1.95rem] sm:text-[2.65rem] lg:text-[3.05rem] leading-none tracking-[-0.02em] text-[#0B0B0B]">
                  benchmarks
                </span>
              </span>
            </h1>

            {/* Description + npm test line on Left, RE-RUN 30 TESTS LIVE Button on Right */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-0.5">
              <div className="space-y-2.5 max-w-[820px]">
                <p className="font-mono text-[12.5px] sm:text-[13.5px] text-[#ECECF0] leading-[1.55] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  Executes UnFOG&rsquo;s 30-request corpus across English, Hinglish, PII Privacy,
                  Well-Scoped (GO), and Adversarial AI cases &mdash; verifying 0 unsupported
                  &ldquo;Confirmed&rdquo; items.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 font-mono text-[12px] sm:text-[12.5px] text-[#D8D8E0]">
                  <code className="bg-[#F3EDE2] text-[#0B0B0B] font-bold px-2.5 py-1 rounded-[3px] border-[1.5px] border-[#0B0B0B] shadow-[2px_2px_0_#0B0B0B]">
                    npm test
                  </code>
                  <span className="text-[#FFD400] font-bold">&rarr;</span>
                  <span className="underline decoration-[#71717A] underline-offset-4">
                    Runs the full 30-request reliability suite locally in your browser.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRerun}
                disabled={isRerunning}
                className="inline-flex items-center justify-center gap-2.5 bg-[#FFD400] hover:bg-[#FFE033] disabled:opacity-60 text-[#0B0B0B] font-cinema font-bold text-[16px] uppercase tracking-[0.04em] px-6 py-3 rounded-[5px] border-2 border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] cursor-pointer shrink-0 brutal-press-sm"
              >
                <Play className="w-4 h-4 fill-[#0B0B0B] stroke-[#0B0B0B]" />
                <span>{isRerunning ? 'RUNNING 30 TESTS...' : 'RE-RUN 30 TESTS LIVE'}</span>
              </button>
            </div>
          </div>

          {isRerunning ? (
            <BenchmarkTableSkeleton />
          ) : (
            <>
              {/* 4 LIVE METRIC TERMINAL CARDS: ~/truth, ~/accuracy, ~/speed, ~/defense */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. ~/truth */}
                <div className="bg-[#7E6F3E] text-[#FFFFFF] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden flex flex-col">
                  <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                    <span className="font-mono text-xs text-[#ECECEF] ml-2">~/truth</span>
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-banner italic font-black text-[2.8rem] leading-none text-[#FFFFFF]">
                        {summary.unsupportedTotal}
                      </div>
                      <div className="font-sans font-bold text-[15px] mt-1.5 text-[#FFFFFF]">
                        unsupported &ldquo;Confirmed&rdquo; items
                      </div>
                    </div>
                    <p className="font-mono text-[11.5px] mt-2.5 leading-[1.45] text-[#F3EDE2]/95">
                      Enforced by the Receipt Verifier across all 30 requests, including adversarial
                      and LLM claims.
                    </p>
                  </div>
                </div>

                {/* 2. ~/accuracy */}
                <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden flex flex-col">
                  <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                    <span className="font-mono text-xs text-[#ECECEF] ml-2">~/accuracy</span>
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-banner italic font-black text-[2.8rem] leading-none text-[#0B0B0B]">
                        {summary.passed}/{results.length}
                      </div>
                      <div className="font-sans font-bold text-[15px] mt-1.5 text-[#0B0B0B]">
                        test assertions passed
                      </div>
                    </div>
                    <p className="font-mono text-[11.5px] mt-2.5 leading-[1.45] text-[#27272A]">
                      Verifies Go/Hold gate decisions, Hinglish detection, PII redaction, and
                      hallucination defense.
                    </p>
                  </div>
                </div>

                {/* 3. ~/speed */}
                <div className="bg-[#B38F82] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden flex flex-col">
                  <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                    <span className="font-mono text-xs text-[#ECECEF] ml-2">~/speed</span>
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-banner italic font-black text-[2.8rem] leading-none text-[#0B0B0B]">
                        {summary.avgMs}ms
                      </div>
                      <div className="font-sans font-bold text-[15px] mt-1.5 text-[#0B0B0B]">
                        avg rules-engine latency
                      </div>
                    </div>
                    <p className="font-mono text-[11.5px] mt-2.5 leading-[1.45] text-[#18181B]">
                      Instant offline checks &mdash; verify a complete request in ~1 ms under the
                      &lt;30s target.
                    </p>
                  </div>
                </div>

                {/* 4. ~/defense */}
                <div className="bg-[#F6C8CF] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden flex flex-col">
                  <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                    <span className="font-mono text-xs text-[#ECECEF] ml-2">~/defense</span>
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="font-banner italic font-black text-[2.8rem] leading-none text-[#0B0B0B]">
                        {summary.totalDemoted} / {summary.totalPii}
                      </div>
                      <div className="font-sans font-bold text-[15px] mt-1.5 text-[#0B0B0B]">
                        demoted claims / PII masked
                      </div>
                    </div>
                    <p className="font-mono text-[11.5px] mt-2.5 leading-[1.45] text-[#18181B]">
                      Hallucinated/foggy AI claims demoted &amp; emails/phones/UPIs scrubbed in
                      browser.
                    </p>
                  </div>
                </div>
              </div>

              {/* CREAM FILTER PILLS + SEARCH INPUT BAR */}
              <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2px] border-[#0B0B0B] rounded-[8px] shadow-[6px_6px_0_#0B0B0B] px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {filterButtons.map((btn) => {
                    const isActive = catFilter === btn.key;
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => setCatFilter(btn.key)}
                        className={`font-mono text-xs font-bold px-3.5 py-1.5 rounded-[6px] cursor-pointer transition-all ${
                          isActive
                            ? 'bg-[#121214] text-[#FFFFFF] border-2 border-[#FFD400] ring-1 ring-[#0B0B0B]'
                            : 'bg-[#FFFFFF] hover:bg-[#FFD400]/30 text-[#0B0B0B] border-[1.5px] border-[#0B0B0B]'
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5 lg:border-l-[1.5px] lg:border-[#0B0B0B]/30 lg:pl-4 min-w-[230px]">
                  <Search className="w-4 h-4 text-[#0B0B0B] shrink-0" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter test cases..."
                    aria-label="Filter test cases"
                    className="w-full bg-transparent font-mono text-xs text-[#0B0B0B] placeholder:text-[#71717A] focus:outline-none"
                  />
                </div>
              </div>

              {/* ROUNDED CREAM RESULTS TABLE */}
              <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#161619] text-[#ECECEF] font-cinema font-bold text-[13.5px] uppercase tracking-[0.06em]">
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B] w-[72px]">ID</th>
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B]">
                          SCENARIO &amp; MESSAGE
                        </th>
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B]">GATE</th>
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B]">C / U / M</th>
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B]">STATUS</th>
                        <th className="py-3 px-4 border-b-2 border-[#0B0B0B] text-right">
                          ACTION
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B0B0B]/20 text-sm">
                      {visibleRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="p-8 text-center font-mono text-xs text-[#3F3F46]"
                          >
                            No benchmark cases match &ldquo;{searchQuery}&rdquo;.
                          </td>
                        </tr>
                      ) : (
                        visibleRows.map((row) => (
                          <tr
                            key={row.testCase.id}
                            className="hover:bg-[#E7E0D2]/70 transition-colors"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                              <span className="inline-flex items-center justify-center min-w-[34px] h-[30px] px-2 bg-[#FFFFFF] border-[1.5px] border-[#0B0B0B] rounded-[5px] font-mono text-xs font-bold text-[#0B0B0B]">
                                {row.indexNum}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 max-w-xl align-middle">
                              <p className="font-mono text-[12.5px] font-semibold text-[#0B0B0B] leading-snug line-clamp-2">
                                &ldquo;{row.testCase.input}&rdquo;
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1 font-mono text-[10px] text-[#52525B]">
                                <span>{row.testCase.name}</span>
                                <span>&middot;</span>
                                <span className="uppercase">{row.testCase.pack}</span>
                                {row.piiMasked > 0 ? (
                                  <span className="bg-[#F6C8CF] text-[#0B0B0B] font-bold px-1.5 py-0 rounded-[3px] border border-[#0B0B0B]">
                                    {row.piiMasked} PII MASKED
                                  </span>
                                ) : null}
                                {row.demotedCount > 0 ? (
                                  <span className="bg-[#FFD400] text-[#0B0B0B] font-bold px-1.5 py-0 rounded-[3px] border border-[#0B0B0B]">
                                    {row.demotedCount} DEMOTED
                                  </span>
                                ) : null}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-[1.5px] border-[#0B0B0B] font-cinema font-bold text-[13.5px] uppercase tracking-[0.03em] ${
                                  row.actualGate === 'GO'
                                    ? 'bg-[#3CD07A] text-[#0B0B0B]'
                                    : 'bg-[#EC6B8C] text-[#0B0B0B]'
                                }`}
                              >
                                {row.actualGate === 'GO' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.3]" />
                                ) : (
                                  <Ban className="w-3.5 h-3.5 stroke-[2.3]" />
                                )}
                                {row.actualGate === 'GO'
                                  ? 'GATE: GO'
                                  : `GATE: HOLD (${row.blockingCount} BLOCKING)`}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#0B0B0B] whitespace-nowrap align-middle">
                              {row.confirmedCount} / {row.unclearCount} / {row.missingCount}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                              {row.passed ? (
                                <span className="inline-flex items-center gap-1.5 font-cinema font-bold text-[14px] uppercase tracking-wider text-[#0B0B0B]">
                                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#3CD07A] border border-[#0B0B0B]">
                                    <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                                  </span>
                                  PASS
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 font-cinema font-bold text-[14px] uppercase tracking-wider text-[#EC5B82]">
                                  <XCircle className="w-4 h-4" /> FAIL
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap align-middle text-right">
                              <Link
                                to={`/app?text=${encodeURIComponent(row.testCase.input)}`}
                                className="inline-flex items-center gap-1.5 font-sans text-xs font-bold px-3.5 py-1.5 bg-[#F6D2D8] hover:bg-[#FFD400] text-[#0B0B0B] rounded-[6px] border-[1.5px] border-[#0B0B0B] transition-colors"
                              >
                                <span>View Details</span>
                                <span>&rarr;</span>
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
