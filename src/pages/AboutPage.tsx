import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import { BrutalButton } from '@/components/ui/BrutalButton';

const ROADMAP = [
  {
    hash: 'a1f3c9e',
    tag: 'round-1',
    color: 'text-[#F7C2CC]',
    text: 'plan: problem, users, workflow, architecture',
    status: 'DONE',
  },
  {
    hash: '7b2d04a',
    tag: 'round-2',
    color: 'text-[#3CD07A]',
    text: 'build: end-to-end review, Receipt Verifier, live link',
    status: 'SHIPPED',
  },
  {
    hash: 'c90e1b7',
    tag: 'round-3',
    color: 'text-[#FFD400]',
    text: 'finish: reply loop (v1->v2 diff), Hinglish mode, A/B/C question pack, 30-request test set',
    status: 'SHIPPED',
  },
  {
    hash: '4d8a6f2',
    tag: 'v1.1',
    color: 'text-[#F7C2CC]',
    text: 'project-type packs (app, design, content) + more Indian languages',
    status: 'NEXT',
  },
  {
    hash: 'e5b17c3',
    tag: 'v2.0',
    color: 'text-[#ECECEF]',
    text: 'shareable zero-account client answer link + WhatsApp/Gmail browser extension',
    status: 'PLANNED',
  },
  {
    hash: '0f9a3d8',
    tag: 'v3.0',
    color: 'text-[#FFD400]',
    text: 'on-device WebGPU extractor + confirmed-scope estimate / SOW export',
    status: 'LONG TERM',
  },
];

export function AboutPage() {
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
            'linear-gradient(180deg, rgba(14,14,16,0.16) 0%, rgba(14,14,16,0.22) 65%, rgba(14,14,16,0.72) 100%)',
        }}
        aria-hidden="true"
      />

      {/* MAIN POSTER CONTAINER */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-7 pb-12 space-y-10">
        {/* ABOVE-THE-FOLD 100VH STAGE — Exact 1:1 Reference Match */}
        <div className="relative lg:min-h-[calc(100vh-94px)] px-2 sm:px-5 pt-3.5 pb-4 flex flex-col justify-between gap-3.5">
          {/* Top-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 left-0 w-6 h-6 border-t-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Top-Right Black Corner Bracket (Over Yellow Diagonal Beam) */}
          <div
            className="pointer-events-none hidden sm:block absolute top-1 right-0 w-6 h-6 border-t-2 border-r-2 border-[#0B0B0B]"
            aria-hidden="true"
          />
          {/* Bottom-Left White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 left-0 w-6 h-6 border-b-2 border-l-2 border-[#ECECEC]"
            aria-hidden="true"
          />
          {/* Bottom-Right White Corner Bracket */}
          <div
            className="pointer-events-none hidden sm:block absolute bottom-1 right-0 w-6 h-6 border-b-2 border-r-2 border-[#ECECEC]"
            aria-hidden="true"
          />

          {/* HEADER BLOCK + WIDE "11 | TEAM AND PARTICIPANT details" BANNER */}
          <div className="space-y-2.5">
            {/* Eyebrow */}
            <div className="pl-1 leading-[1.35]">
              <div className="font-mono text-[12px] sm:text-[13px] font-semibold uppercase tracking-wider text-[#FFD400]">
                FIG. 07 // ABOUT
              </div>
              <div className="font-sans text-[13px] text-[#ECECF0]">
                Team &amp; Participant Details
              </div>
            </div>

            {/* 11 Tile + Wide Cream Banner */}
            <div className="flex items-stretch gap-3 pt-0.5">
              <div className="w-16 sm:w-20 bg-[#F7C2CC] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[5px_5px_0_#0B0B0B] flex items-center justify-center font-un text-3xl sm:text-[2.35rem] leading-none shrink-0 select-none">
                11
              </div>

              <div className="flex-1 bg-[#F3EDE2] text-[#0B0B0B] border-2 border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] px-5 sm:px-6 py-2.5 flex flex-wrap items-center gap-3.5">
                <h1 className="flex flex-wrap items-center gap-3.5 select-none">
                  <span className="font-un inline-block -skew-x-[8deg] text-2xl sm:text-[2.25rem] leading-none tracking-[0.01em] text-[#0B0B0B]">
                    TEAM AND PARTICIPANT
                  </span>
                  <span className="inline-block -skew-x-[10deg] bg-[#F7C2CC] border-2 border-[#0B0B0B] px-3.5 py-0.5">
                    <span className="inline-block skew-x-[10deg] font-sans italic font-medium text-xl sm:text-[1.85rem] leading-none tracking-[-0.02em] text-[#0B0B0B]">
                      details
                    </span>
                  </span>
                </h1>
              </div>
            </div>
          </div>

          {/* TWO-COLUMN TEAM & FOUNDERS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
            {/* LEFT: braket@unfog:~ whoami */}
            <div className="lg:col-span-5 bg-[#161619] text-[#FFFFFF] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex flex-col">
              <div className="bg-[#121215] px-4 py-2.5 border-b border-[#323238] flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#EC6B88]" />
                <span className="w-3 h-3 rounded-full bg-[#F5C400]" />
                <span className="w-3 h-3 rounded-full bg-[#38D97A]" />
                <span className="font-mono text-xs sm:text-[13px] text-[#ECECEF] ml-2">
                  braket@unfog:~ whoami
                </span>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="font-cinema font-bold text-sm uppercase tracking-[0.08em] text-[#FFD400]">
                    TEAM NAME
                  </div>

                  <div className="font-display font-extrabold text-[2.85rem] sm:text-[3.45rem] text-[#FFFFFF] tracking-tight leading-none">
                    ⟨Bra|Ket⟩
                  </div>

                  <p className="font-mono text-sm font-semibold text-[#F48CA4]">
                    $ messy request | clear brief
                  </p>

                  <p className="font-mono text-xs sm:text-[12.5px] text-[#E4E4E7] leading-[1.6] pt-1">
                    From Dirac bra-ket notation, written <code>⟨a|b⟩</code>: the link between two
                    states. A vague client phrase sits in superposition across dozens of possible
                    meanings &mdash; UnFOG collapses it into one confirmed decision.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="border-t border-[#2E2E34] pt-3 font-mono text-xs space-y-1.5 text-[#ECECEF]">
                    <div>
                      <span className="text-[#FFD400] font-bold inline-block w-24">PROBLEM:</span>
                      <span>BriefReady Project Brief Review</span>
                    </div>
                    <div>
                      <span className="text-[#FFD400] font-bold inline-block w-24">
                        PRINCIPLE:
                      </span>
                      <span>NO RECEIPT, NO FACT.</span>
                    </div>
                  </div>

                  {/* Bottom Coral Banner + 5 Diagonal Slashes */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="-skew-x-[10deg] bg-[#F27999] text-[#0B0B0B] px-4 py-1.5">
                      <span className="font-un block text-xl sm:text-[1.45rem] tracking-[0.02em] leading-none">
                        NO RECEIPT, NO FACT.
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pr-1" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className="inline-block w-2 h-5 bg-[#F27999] -skew-x-[24deg]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Two Stacked Founder Terminals */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              {/* FOUNDER 1: ~/ishan_narayan_shukla.md */}
              <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex-1 flex flex-col">
                <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                  <span className="font-mono text-xs text-[#ECECEF] ml-2">
                    ~/ishan_narayan_shukla.md
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="font-un text-2xl sm:text-[1.75rem] tracking-[0.01em] leading-none text-[#0B0B0B]">
                          ISHAN NARAYAN SHUKLA
                        </h2>
                        <p className="font-mono text-[11.5px] font-bold uppercase mt-1.5 text-[#0B0B0B]">
                          <span className="bg-[#FFD400] px-1.5 py-0.5 mr-1.5 border border-[#0B0B0B]">
                            ROLE:
                          </span>
                          AI + CORE ENGINE LEAD
                        </p>
                      </div>

                      <a
                        href="mailto:ishanshukla08072007@gmail.com"
                        className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold bg-[#FFFFFF] hover:bg-[#FFD400] text-[#0B0B0B] px-2.5 py-1 rounded-[3px] border-[1.5px] border-[#0B0B0B] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>ishanshukla08072007@gmail.com</span>
                      </a>
                    </div>

                    <p className="font-sans text-xs sm:text-[13px] font-medium text-[#18181B]">
                      Computer Science and Engineering with Specialization in Quantum Technologies
                      &middot; <strong>IIIT Manipur</strong>
                    </p>
                  </div>

                  <ul className="font-mono text-[11.5px] space-y-1 pt-2 border-t border-[#0B0B0B]/20 text-[#18181B]">
                    <li>
                      &#9632; Extraction prompts, strict Zod JSON schema &amp; swappable LLM
                      adapter
                    </li>
                    <li>&#9632; Receipt Verifier &amp; Go / Hold readiness gate logic</li>
                    <li>
                      &#9632; Serverless API, PII masking, offline rules fallback &amp; Reply Loop
                      (v1&rarr;v2)
                    </li>
                    <li>&#9632; 30-request Vitest reliability benchmark suite</li>
                  </ul>
                </div>
              </div>

              {/* FOUNDER 2: ~/sanu_mishra.md */}
              <div className="bg-[#F7C7CE] text-[#0B0B0B] border-[2.5px] border-[#ECE7DC] rounded-[10px] shadow-[8px_8px_0_#0B0B0B] overflow-hidden flex-1 flex flex-col">
                <div className="bg-[#161619] px-4 py-2 border-b-2 border-[#0B0B0B] flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
                  <span className="font-mono text-xs text-[#ECECEF] ml-2">~/sanu_mishra.md</span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2.5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="font-un text-2xl sm:text-[1.75rem] tracking-[0.01em] leading-none text-[#0B0B0B]">
                          SANU MISHRA
                        </h2>
                        <p className="font-mono text-[11.5px] font-bold uppercase mt-1.5 text-[#0B0B0B]">
                          <span className="bg-[#FFD400] px-1.5 py-0.5 mr-1.5 border border-[#0B0B0B]">
                            ROLE:
                          </span>
                          PRODUCT + FRONTEND LEAD
                        </p>
                      </div>

                      <a
                        href="mailto:mishrasanuu@gmail.com"
                        className="inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold bg-[#F3EDE2] hover:bg-[#FFD400] text-[#0B0B0B] px-2.5 py-1 rounded-[3px] border-[1.5px] border-[#0B0B0B] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>mishrasanuu@gmail.com</span>
                      </a>
                    </div>

                    <p className="font-sans text-xs sm:text-[13px] font-medium text-[#18181B]">
                      Computer Science and Engineering &middot; <strong>UCER Prayagraj</strong>
                    </p>
                  </div>

                  <ul className="font-mono text-[11.5px] space-y-1 pt-2 border-t border-[#0B0B0B]/20 text-[#18181B]">
                    <li>
                      &#9632; Review Studio UX: highlighted original wording + linked verification
                      cards
                    </li>
                    <li>
                      &#9632; Editable compiled brief, deliverables checklist &amp; one-click
                      copy/export
                    </li>
                    <li>
                      &#9632; Neo-Brutalist design system, keyboard &amp; contrast accessibility
                    </li>
                    <li>&#9632; Hinglish vague-word lexicon &amp; one-tap A/B/C Question Pack</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BELOW-THE-FOLD: SCOPE BOUNDARIES + ARCHITECTURE + ROADMAP */}
        <div className="px-2 sm:px-5 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#F3EDE2] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
              <div className="bg-[#161619] text-[#3CD07A] px-4 py-2 border-b-2 border-[#0B0B0B] font-mono text-xs font-bold">
                &gt; IN SCOPE
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-cinema font-extrabold text-2xl uppercase">Focused by Design</h3>
                <p className="font-mono text-xs leading-relaxed text-[#18181B]">
                  One messy text request in, one receipt-verified brief out. Drafts live privately
                  in your browser&rsquo;s <code>localStorage</code>. Works offline in deterministic
                  rules-only mode or via the optional serverless LLM adapter.
                </p>
              </div>
            </div>

            <div className="bg-[#EAD3C3] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
              <div className="bg-[#161619] text-[#FFD400] px-4 py-2 border-b-2 border-[#0B0B0B] font-mono text-xs font-bold">
                &gt; OUT OF SCOPE (HONEST LIMITS)
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-cinema font-extrabold text-2xl uppercase">
                  What We Deliberately Skip
                </h3>
                <p className="font-mono text-xs leading-relaxed text-[#18181B]">
                  No user accounts, no remote database, no file uploads, no third-party PM
                  integrations, and no payment processing. Zero friction between receiving a
                  WhatsApp message and sending clear follow-up questions.
                </p>
              </div>
            </div>

            <div className="bg-[#F7C7CE] text-[#0B0B0B] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[6px_6px_0_#0B0B0B] overflow-hidden">
              <div className="bg-[#161619] text-[#F7C2CC] px-4 py-2 border-b-2 border-[#0B0B0B] font-mono text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                STACK &amp; PRIVACY DISCLOSURE
              </div>
              <div className="p-5">
                <ul className="font-mono text-xs space-y-1.5 text-[#18181B]">
                  <li>&#9632; React 19 + TypeScript + Vite + Tailwind CSS v4</li>
                  <li>&#9632; Zod schema validation + Vitest 30-request suite</li>
                  <li>
                    &#9632; Vercel serverless <code>/api/extract</code> (rate-limited, stateless)
                  </li>
                  <li>&#9632; Browser PII masking before any network call</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Roadmap Terminal */}
          <div className="bg-[#161619] text-[#FFFFFF] border-[2px] border-[#ECE7DC] rounded-[10px] shadow-[7px_7px_0_#0B0B0B] overflow-hidden">
            <div className="bg-[#121215] px-4 py-2.5 border-b border-[#323238] flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC6B88]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#F5C400]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#38D97A]" />
              <span className="font-mono text-xs text-[#ECECEF] ml-2">
                braket@unfog:~ git log --graph (roadmap)
              </span>
            </div>
            <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm space-y-2.5 overflow-x-auto">
              {ROADMAP.map((item) => (
                <div key={item.hash} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className={`${item.color} font-bold`}>* {item.hash}</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#0E0E10] text-[#ECECEF] rounded-[3px] border border-[#34343C]">
                    {item.tag}
                  </span>
                  <span className="text-[#F5F7F2] flex-1 min-w-[220px]">{item.text}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-[3px] bg-[#FFD400] text-[#0B0B0B]">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border-2 border-[#0B0B0B] shadow-[6px_6px_0_#0B0B0B] bg-[#F3EDE2] text-[#0B0B0B] p-6">
            <div>
              <h3 className="font-cinema font-extrabold text-3xl uppercase">
                Explore the Source &amp; Try UnFOG
              </h3>
              <p className="font-sans text-sm text-[#27272A] mt-1">
                Public GitHub repository with full engine source, serverless adapter, and
                30-request Vitest suite.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/app">
                <BrutalButton variant="yellow" size="md">
                  Open Review Studio
                  <ArrowRight className="w-4 h-4" />
                </BrutalButton>
              </Link>
              <a
                href="https://github.com/Sanumishra05/unFOG"
                target="_blank"
                rel="noreferrer"
              >
                <BrutalButton variant="white" size="md">
                  GitHub Repo
                  <ExternalLink className="w-4 h-4" />
                </BrutalButton>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
