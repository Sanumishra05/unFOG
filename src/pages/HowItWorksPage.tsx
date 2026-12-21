import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Search, ShieldAlert, XCircle } from 'lucide-react';
import { VAGUE_LEXICON } from '@/engine/lexicon';
import { detectVagueOnlyQuote, findExactReceiptSpan } from '@/engine/verifier';
import { LabelBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

export function HowItWorksPage() {
  // Interactive Receipt Verifier Sandbox state
  const [sandboxSource, setSandboxSource] = useState(
    "need a modern website for my bakery ASAP. Home, Menu, Contact pages. I'll send the photos."
  );
  const [sandboxQuote, setSandboxQuote] = useState('Home, Menu, Contact pages');
  const [sandboxClaim, setSandboxClaim] = useState<'CONFIRMED' | 'UNCLEAR'>('CONFIRMED');

  // Lexicon filter state
  const [lexSearch, setLexSearch] = useState('');
  const [lexLang, setLexLang] = useState<'all' | 'en' | 'hinglish'>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const FAQS = [
    {
      q: 'How does UnFOG guarantee 0 unsupported "Confirmed" items?',
      a: 'Every item labeled CONFIRMED or UNCLEAR — whether suggested by an LLM or our rules engine — must pass through findExactReceiptSpan() in src/engine/verifier.ts. If the quoted phrase is not found verbatim in the client request after whitespace and case normalization, plain code automatically demotes it to MISSING.',
    },
    {
      q: 'Does UnFOG require an API key or user account to work?',
      a: 'No. UnFOG ships with a fast, offline-ready deterministic English + Hinglish Rules Engine so you can paste and review briefs immediately without signing up or configuring keys. If LLM_API_KEY is set on Vercel, /api/extract adds hosted LLM suggestions while the Receipt Verifier remains the final arbiter.',
    },
    {
      q: 'Are client emails, phone numbers, or UPI IDs ever sent to an external AI?',
      a: 'No. Stage 1 (SCAN) runs strictly inside your browser and replaces emails, phone numbers, and UPI IDs with placeholders like [EMAIL_1], [PHONE_1], and [UPI_1] before any network call is ever attempted. Server-side storage is zero.',
    },
    {
      q: 'How does the Reply Loop (v1 -> v2) work?',
      a: 'Send the generated A / B / C Collapse Question Pack to your client on WhatsApp or email. When they reply (e.g. "1A, 2B, budget is Rs 18,000"), paste their message into the Reply Loop tab. UnFOG collapses matching Missing/Unclear items into Confirmed with their reply phrase stored as the verified receipt, compiles Brief v2, and updates the Go/Hold gate.',
    },
  ];

  const sandboxResult = useMemo(() => {
    const span = findExactReceiptSpan(sandboxQuote, sandboxSource);
    if (!span) {
      return {
        finalLabel: 'MISSING' as const,
        verified: false,
        demoted: true,
        reason:
          'Quote does NOT exist verbatim in source request after whitespace/case normalization -> DEMOTED to MISSING (NO RECEIPT, NO FACT).',
        span: null,
        matchedSlice: null,
      };
    }

    const matchedSlice = sandboxSource.slice(span.start, span.end);
    if (sandboxClaim === 'CONFIRMED') {
      const vagueHit = detectVagueOnlyQuote(matchedSlice);
      if (vagueHit) {
        return {
          finalLabel: 'UNCLEAR' as const,
          verified: true,
          demoted: true,
          reason: `Receipt exists at chars ${span.start}–${span.end}, but contains foggy phrasing ("${vagueHit}") -> DEMOTED from CONFIRMED to UNCLEAR.`,
          span,
          matchedSlice,
        };
      }
    }

    return {
      finalLabel: sandboxClaim,
      verified: true,
      demoted: false,
      reason: `Exact verbatim receipt verified at chars ${span.start}–${span.end}. Safe to include in compiled brief.`,
      span,
      matchedSlice,
    };
  }, [sandboxSource, sandboxQuote, sandboxClaim]);

  const filteredLexicon = useMemo(() => {
    const q = lexSearch.trim().toLowerCase();
    return VAGUE_LEXICON.filter((entry) => {
      if (lexLang !== 'all' && entry.lang !== lexLang) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.whyFoggy.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [lexSearch, lexLang]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
      {/* Header */}
      <div className="space-y-4">
        <SectionHeader
          number="06"
          path="braket@unfog:~/how-it-works"
          lead="TECH PLAN AND THE HARD"
          accentWord="part"
          accentColor="blue"
        />
        <p className="text-base sm:text-lg text-[#222222] max-w-3xl font-medium leading-relaxed">
          Stopping an LLM from presenting a guess as a fact is the hardest part of project-brief
          automation. UnFOG solves this structurally: <strong>the model only suggests</strong>, and{' '}
          <strong>plain deterministic code decides what counts as Confirmed</strong>.
        </p>
      </div>

      {/* 4-Stage Pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <TerminalWindow title="~/1_scan.md" tone="yellow" bodyClassName="p-5 space-y-2">
          <h3 className="font-display font-bold text-xl">1. SCAN</h3>
          <p className="text-sm font-medium leading-relaxed">
            Runs 100% in your browser, zero AI. Masks emails, phones &amp; UPI IDs locally, then
            spots dates, budgets, pages, and EN + Hinglish vague words.
          </p>
        </TerminalWindow>
        <TerminalWindow title="~/2_extract.md" tone="blue" bodyClassName="p-5 space-y-2">
          <h3 className="font-display font-bold text-xl">2. EXTRACT</h3>
          <p className="text-sm font-medium leading-relaxed">
            Serverless LLM adapter at <code>temperature: 0</code> returns strict Zod-validated JSON
            (or falls back seamlessly to our offline deterministic Rules Engine).
          </p>
        </TerminalWindow>
        <TerminalWindow title="~/3_verify.md" tone="pink" bodyClassName="p-5 space-y-2">
          <h3 className="font-display font-bold text-xl">3. VERIFY</h3>
          <p className="text-sm font-medium leading-relaxed">
            The Receipt Verifier checks every quote verbatim against the masked request. Missing
            receipts are demoted to MISSING; foggy quotes are demoted to UNCLEAR.
          </p>
        </TerminalWindow>
        <TerminalWindow title="~/4_compile.md" tone="green" bodyClassName="p-5 space-y-2">
          <h3 className="font-display font-bold text-xl">4. COMPILE</h3>
          <p className="text-sm font-medium leading-relaxed">
            Brief, deliverables checklist, and A/B/C Collapse Questions are compiled from templates
            using verified items only — zero AI prose.
          </p>
        </TerminalWindow>
      </div>

      {/* Core Algorithm + Interactive Receipt Verifier Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <TerminalWindow
          title="braket@unfog ~ verify.ts"
          tone="terminal"
          className="lg:col-span-5"
          bodyClassName="p-5 space-y-4"
        >
          <div>
            <h3 className="font-display font-bold text-xl text-[#FFE14D]">THE HARDEST PART</h3>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1 leading-relaxed">
              Every candidate item — whether produced by an LLM or a rule — must pass this
              deterministic gate before touching the compiled brief:
            </p>
          </div>
          <pre className="bg-[#0B0B0D] border border-[#2E2E34] p-4 font-mono text-xs text-[#5CE67D] overflow-x-auto leading-relaxed">
{`for (const item of candidateItems) {
  if (item.label === 'CONFIRMED' || item.label === 'UNCLEAR') {
    const span = findExactReceiptSpan(item.quote, request);
    if (!span) {
      item.label = 'MISSING';     // no receipt -> demoted
    } else if (item.label === 'CONFIRMED' && isVague(item.quote)) {
      item.label = 'UNCLEAR';     // foggy word -> demoted
    }
  }
}
brief = compileFromTemplates(verifiedItems); // no AI prose`}
          </pre>
          <p className="font-mono text-xs text-[#A1A1AA] leading-relaxed">
            Missing items are reconciled from a fixed Decision Checklist (pages, features, content,
            design, date, budget, sign-off, domain/hosting) — not from LLM guesswork.
          </p>
        </TerminalWindow>

        {/* Interactive Verifier Sandbox */}
        <TerminalWindow
          title="~/receipt_verifier_sandbox.ts — Try Breaking It Live"
          tone="white"
          className="lg:col-span-7"
          bodyClassName="p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-xl">Interactive Receipt Verifier Sandbox</h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSandboxQuote('Home, Menu, Contact pages');
                  setSandboxClaim('CONFIRMED');
                }}
                className="font-mono text-[10px] font-bold px-2 py-1 bg-[#5CE67D] border border-[#111111] cursor-pointer"
              >
                Honest Quote
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandboxQuote('ASAP');
                  setSandboxClaim('CONFIRMED');
                }}
                className="font-mono text-[10px] font-bold px-2 py-1 bg-[#FFE14D] border border-[#111111] cursor-pointer"
              >
                Foggy Quote
              </button>
              <button
                type="button"
                onClick={() => {
                  setSandboxQuote('budget is Rs 50,000 with Stripe');
                  setSandboxClaim('CONFIRMED');
                }}
                className="font-mono text-[10px] font-bold px-2 py-1 bg-[#FF7EB6] border border-[#111111] cursor-pointer"
              >
                Fabricated AI Quote
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="sb-source"
                className="font-mono text-[11px] font-bold uppercase block mb-1"
              >
                1. Original Client Request
              </label>
              <textarea
                id="sb-source"
                rows={2}
                value={sandboxSource}
                onChange={(e) => setSandboxSource(e.target.value)}
                className="w-full p-2.5 bg-[#FAF5E8] border-2 border-[#111111] font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="sb-quote"
                  className="font-mono text-[11px] font-bold uppercase block mb-1"
                >
                  2. Candidate Quote Claimed by Model
                </label>
                <input
                  id="sb-quote"
                  type="text"
                  value={sandboxQuote}
                  onChange={(e) => setSandboxQuote(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF5E8] border-2 border-[#111111] font-mono text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="sb-claim"
                  className="font-mono text-[11px] font-bold uppercase block mb-1"
                >
                  3. Candidate Label
                </label>
                <select
                  id="sb-claim"
                  value={sandboxClaim}
                  onChange={(e) => setSandboxClaim(e.target.value as 'CONFIRMED' | 'UNCLEAR')}
                  className="w-full p-2.5 bg-white border-2 border-[#111111] font-mono text-xs font-bold"
                >
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="UNCLEAR">UNCLEAR</option>
                </select>
              </div>
            </div>
          </div>

          {/* Live Verifier Verdict */}
          <div
            className={`border-2 border-[#111111] p-4 space-y-2 ${
              sandboxResult.demoted
                ? sandboxResult.finalLabel === 'MISSING'
                  ? 'bg-[#FFF0F6]'
                  : 'bg-[#FFF9DB]'
                : 'bg-[#DCFCE7]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                {sandboxResult.demoted ? (
                  sandboxResult.finalLabel === 'MISSING' ? (
                    <XCircle className="w-4 h-4 text-[#B91C1C]" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-[#B45309]" />
                  )
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                )}
                <span>VERIFIER DECISION:</span>
                {sandboxClaim !== sandboxResult.finalLabel ? (
                  <span className="line-through opacity-60">{sandboxClaim}</span>
                ) : null}
                {sandboxClaim !== sandboxResult.finalLabel ? <span>-&gt;</span> : null}
                <LabelBadge label={sandboxResult.finalLabel} />
              </div>
              {sandboxResult.span ? (
                <span className="font-mono text-[11px] bg-white px-2 py-0.5 border border-[#111111]">
                  span: [{sandboxResult.span.start}..{sandboxResult.span.end}]
                </span>
              ) : null}
            </div>
            <p className="font-mono text-xs text-[#222222] leading-relaxed">
              {sandboxResult.reason}
            </p>
          </div>
        </TerminalWindow>
      </div>

      {/* Searchable EN + Hinglish Vague-Word Lexicon Explorer */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase bg-[#5CE67D] px-2 py-0.5 border-2 border-[#111111]">
              IMPROVEMENT 2 // LEXICON
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">
              English + Hinglish Foggy-Word Lexicon ({VAGUE_LEXICON.length} rules)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#555555]" />
              <input
                type="search"
                value={lexSearch}
                onChange={(e) => setLexSearch(e.target.value)}
                placeholder="Search e.g. jaldi, modern..."
                className="pl-9 pr-3 py-2 bg-white border-2 border-[#111111] font-mono text-xs w-56"
              />
            </div>
            {(['all', 'en', 'hinglish'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLexLang(lang)}
                className={`font-mono text-xs font-bold uppercase px-3 py-2 border-2 border-[#111111] cursor-pointer ${
                  lexLang === lang ? 'bg-[#FFE14D] brutal-shadow-sm' : 'bg-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLexicon.map((entry) => (
            <div
              key={entry.term}
              className="brutal-border brutal-shadow-sm bg-white p-4 space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-sm bg-[#FFE14D] px-2 py-0.5 border border-[#111111]">
                    &ldquo;{entry.term}&rdquo;
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border border-[#111111] ${
                        entry.lang === 'hinglish' ? 'bg-[#5CE67D]' : 'bg-[#67B7FF]'
                      }`}
                    >
                      {entry.lang}
                    </span>
                    {entry.blocking ? (
                      <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[#FF5C5C] text-white border border-[#111111]">
                        BLOCKING
                      </span>
                    ) : null}
                  </div>
                </div>
                <p className="text-xs text-[#333333] leading-relaxed">{entry.whyFoggy}</p>
              </div>
              <div className="pt-2 border-t border-[#E5E5E5] font-mono text-[11px] text-[#111111]">
                <span className="font-bold">Collapse Q:</span> {entry.questionEn}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive FAQ Accordion */}
      <div className="space-y-4">
        <div>
          <span className="font-mono text-xs font-bold uppercase bg-[#B892FF] px-2 py-0.5 border-2 border-[#111111]">
            FAQ // ARCHITECTURE &amp; PRIVACY
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="brutal-border brutal-shadow-sm bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className={`w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg cursor-pointer transition-colors ${
                    isOpen ? 'bg-[#FFE14D] border-b-2 border-[#111111]' : 'bg-white hover:bg-[#FAF5E8]'
                  }`}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen ? (
                  <div className="px-5 py-4 text-sm sm:text-base text-[#222222] leading-relaxed bg-white">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="flex flex-wrap justify-between items-center gap-4 brutal-border brutal-shadow bg-[#FFE14D] p-6">
        <div>
          <h3 className="font-display font-bold text-2xl">Want to see this verified across 30 real requests?</h3>
          <p className="text-sm font-medium mt-1">
            Run our live 30-request Vitest benchmark corpus directly in your browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/benchmarks">
            <BrutalButton variant="black" size="md">
              Open 30-Test Bench
              <ArrowRight className="w-4 h-4" />
            </BrutalButton>
          </Link>
          <Link to="/app">
            <BrutalButton variant="white" size="md">
              Open Review Studio
            </BrutalButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
