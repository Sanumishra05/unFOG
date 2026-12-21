import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  Languages,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { reviewBriefDeterministic } from '@/engine/pipeline';
import { SAMPLE_PRESETS } from '@/engine/samples';
import { GateBadge, LabelBadge } from '@/components/ui/Badges';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';
import { UnfogLogo } from '@/components/ui/UnfogLogo';

const ANATOMY_QUESTIONS = [
  'Pages: how many, which ones?',
  'Features: forms, shop, login?',
  'Content: who writes and supplies it?',
  '"Modern": what does it look like?',
  '"Quickly": by which date?',
  '"Done": who signs it off?',
  'Budget and number of revisions?',
  'Domain, hosting, launch?',
];

const PERSONAS = [
  {
    title: '> FREELANCERS (PRIMARY)',
    tone: 'blue' as const,
    who: 'Web, app, design and content freelancers working solo.',
    quote: '"bhai ek modern website bana do, jaldi chahiye"',
    pain: 'Start building, then learn the client meant something else.',
    need: 'Scope made clear before quoting.',
  },
  {
    title: '> SMALL TEAMS',
    tone: 'green' as const,
    who: '2 to 10 person studios where the person who takes the request is not the one who builds it.',
    quote: '"client wants a simple app, ASAP"',
    pain: 'Details live in one head and get lost in the hand-off.',
    need: 'One shared brief, fewer clarification calls.',
  },
  {
    title: '> CLIENTS',
    tone: 'pink' as const,
    who: 'Shop owners, startups and students. Not technical.',
    quote: '"just make it look premium"',
    pain: 'They do not know what to specify, so they leave it out.',
    need: 'A few simple questions, answerable in one message.',
  },
  {
    title: '> STUDENT DEVS',
    tone: 'orange' as const,
    who: 'First-time builders and interns who say yes too fast.',
    quote: '"sure sir, will do it by tomorrow"',
    pain: 'Gaps show up halfway, after a date was promised.',
    need: 'A checklist of what to ask before saying yes.',
  },
];

const WORKFLOW_STEPS = [
  {
    path: '~/1_paste.md',
    num: '1 PASTE',
    tone: 'yellow' as const,
    desc: 'One request as received: chat, email or DM. Nothing else needed.',
  },
  {
    path: '~/2_scan.md',
    num: '2 SCAN',
    tone: 'blue' as const,
    desc: 'In the browser: mask emails, phones & UPI; spot dates, budgets and vague words (EN + Hinglish).',
  },
  {
    path: '~/3_extract.md',
    num: '3 EXTRACT',
    tone: 'pink' as const,
    desc: 'Strict JSON extraction (hosted LLM adapter or offline rules): label, category and exact quote.',
  },
  {
    path: '~/4_verify.md',
    num: '4 VERIFY',
    tone: 'orange' as const,
    desc: 'Receipt Verifier checks each quote exists in the original. No receipt means demoted.',
  },
  {
    path: '~/5_review.md',
    num: '5 REVIEW',
    tone: 'green' as const,
    desc: 'Original on the left with color highlights, cards on the right, Go / Hold gate on top.',
  },
  {
    path: '~/6_edit.md',
    num: '6 EDIT',
    tone: 'violet' as const,
    desc: 'Brief and checklist compiled from verified items only. Gaps say "To be confirmed". Edit anything.',
  },
  {
    path: '~/7_send.md',
    num: '7 SEND',
    tone: 'yellow' as const,
    desc: 'Copy brief, checklist and prioritised client questions. Paste answers back for Brief v2 + diff.',
  },
];

export function LandingPage() {
  const [heroPresetIdx, setHeroPresetIdx] = useState(0);
  const heroPreset = SAMPLE_PRESETS[heroPresetIdx];

  const livePreview = useMemo(
    () => reviewBriefDeterministic(heroPreset.text, { pack: heroPreset.pack }),
    [heroPreset]
  );

  const confirmedPreview = livePreview.items.filter((i) => i.label === 'CONFIRMED');
  const unclearPreview = livePreview.items.filter((i) => i.label === 'UNCLEAR');
  const missingPreview = livePreview.items.filter((i) => i.label === 'MISSING');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-12 space-y-20 sm:space-y-24">
      {/* HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Tilted Stamp Badges (from Slide 1) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-block bg-[#FFE14D] font-mono text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 brutal-border brutal-shadow-sm -rotate-1">
              NO RECEIPT, NO FACT.
            </span>
            <span className="inline-block bg-[#67B7FF] font-mono text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 brutal-border brutal-shadow-sm rotate-1">
              the BriefReady challenge
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="sr-only">UnFOG — Foggy request in, clear brief out.</h1>
            <UnfogLogo size="hero" />
            <p className="font-editorial italic font-normal text-3xl sm:text-5xl text-[#111111] leading-tight pt-1">
              foggy request in, clear brief out.
            </p>
          </div>

          <p className="text-base sm:text-lg text-[#222222] leading-relaxed max-w-xl font-medium">
            A project-brief reviewer that quotes the client verbatim, flags what is foggy across
            English &amp; Hinglish, verifies every fact with deterministic code, and keeps every
            unknown marked <span className="font-mono font-bold bg-[#FFE14D] px-1.5 py-0.5 border border-[#111111]">&ldquo;To be confirmed&rdquo;</span>.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link to="/app">
              <BrutalButton variant="yellow" size="lg">
                Open Review Studio
                <ArrowRight className="w-4 h-4" />
              </BrutalButton>
            </Link>
            <Link to="/how-it-works">
              <BrutalButton variant="white" size="lg">
                Inspect Receipt Verifier
              </BrutalButton>
            </Link>
          </div>

          {/* Trust / Zero-Storage Strip */}
          <div className="brutal-border brutal-shadow-sm bg-white p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-bold text-lg tracking-tight">TEAM BraKet</span>
              <span className="font-mono text-xs bg-[#FFE14D] px-2 py-0.5 border border-[#111111] font-bold">
                &lt;messy request | clear brief&gt;
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#333333]">
              <ShieldCheck className="w-4 h-4 text-[#111111]" />
              <span>Browser PII mask · No accounts</span>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Live Interactive Terminal Preview */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.06 }}
          className="lg:col-span-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#333333]">
              Live Engine Preview — Switch Sample:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PRESETS.slice(0, 3).map((preset, idx) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setHeroPresetIdx(idx)}
                  className={`font-mono text-[11px] font-bold px-2.5 py-1 border-2 border-[#111111] cursor-pointer transition-colors ${
                    heroPresetIdx === idx
                      ? 'bg-[#FFE14D] brutal-shadow-sm'
                      : 'bg-white hover:bg-[#FAF5E8]'
                  }`}
                >
                  {idx === 0 ? 'Bakery (EN)' : idx === 1 ? 'Coaching (Hinglish)' : 'Studio App'}
                </button>
              ))}
            </div>
          </div>

          <TerminalWindow
            title={`braket@unfog ~ zsh  [${heroPreset.sourceChannel}]`}
            tone="terminal"
            shadow="lg"
            rightSlot={
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-[#5CE67D] text-[#111111] border border-[#111111]">
                LIVE OUTPUT
              </span>
            }
            bodyClassName="p-5 font-mono text-xs sm:text-[13px] space-y-4 leading-relaxed"
          >
            <div>
              <div className="text-[#5CE67D]">~ % cat request.txt</div>
              <p className="text-[#FAF5E8] mt-1.5 pl-3 border-l-2 border-[#3F3F46] whitespace-pre-wrap">
                &ldquo;{livePreview.scan.maskedText}&rdquo;
              </p>
              {livePreview.scan.redactions.length > 0 ? (
                <div className="mt-2 text-[11px] text-[#67B7FF]">
                  # browser scanner masked {livePreview.scan.redactions.length} PII token
                  {livePreview.scan.redactions.length === 1 ? '' : 's'} locally before extraction
                </div>
              ) : null}
            </div>

            <div className="space-y-2 pt-1 border-t border-[#2E2E34]">
              <div className="text-[#5CE67D]">~ % unfog review --verify-receipts</div>

              <div className="grid grid-cols-[110px_32px_1fr] gap-2 items-baseline">
                <span className="font-bold text-[#5CE67D]">CONFIRMED</span>
                <span className="font-bold text-white">{confirmedPreview.length}</span>
                <span className="text-[#D4D4D8] truncate">
                  {confirmedPreview
                    .slice(0, 2)
                    .map((i) => `"${i.quote}"`)
                    .join(', ') || 'receipts verified'}
                </span>
              </div>

              <div className="grid grid-cols-[110px_32px_1fr] gap-2 items-baseline">
                <span className="font-bold text-[#FFE14D]">UNCLEAR</span>
                <span className="font-bold text-white">{unclearPreview.length}</span>
                <span className="text-[#FFE14D] truncate">
                  {unclearPreview
                    .slice(0, 3)
                    .map((i) => `"${i.quote}"`)
                    .join(', ') || 'none'}
                </span>
              </div>

              <div className="grid grid-cols-[110px_32px_1fr] gap-2 items-baseline">
                <span className="font-bold text-[#FF7EB6]">MISSING</span>
                <span className="font-bold text-white">{missingPreview.length}</span>
                <span className="text-[#FF7EB6] truncate">
                  {missingPreview
                    .slice(0, 3)
                    .map((i) => i.title.split(' ')[0].toLowerCase())
                    .join(', ')}
                  {missingPreview.length > 3 ? ', ...' : ''}
                </span>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#2E2E34]">
                <GateBadge
                  status={livePreview.gate.status}
                  blockingCount={livePreview.gate.blockingCount}
                  size="sm"
                />
                <Link
                  to={`/app?preset=${heroPreset.id}`}
                  className="inline-flex items-center gap-1.5 text-[#FFE14D] hover:underline font-bold"
                >
                  Open this brief in Studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </TerminalWindow>
        </motion.div>
      </section>

      {/* SECTION 01: WHAT THE PROBLEM REALLY IS */}
      <section className="space-y-6">
        <SectionHeader
          number="01"
          path="braket@unfog:~/01"
          lead="WHAT THE PROBLEM REALLY"
          accentWord="is"
          accentColor="yellow"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <TerminalWindow title="braket@unfog ~ why" tone="terminal">
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#FFE14D] leading-tight">
                Summaries are easy.
              </h3>
              <p className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight mb-3">
                Trust is the hard part.
              </p>
              <p className="text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                When a tool fills gaps silently, client and builder end up expecting different
                things. A good brief admits what is still unknown.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> RULE 1: LABEL EVERYTHING" tone="green" bodyClassName="p-4">
              <p className="font-bold text-sm sm:text-base">
                Confirmed, Unclear or Missing. Nothing in between.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> RULE 2: QUOTE THE CLIENT" tone="blue" bodyClassName="p-4">
              <p className="font-bold text-sm sm:text-base">
                Confirmed and Unclear points cite the exact verbatim phrase from the message.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> RULE 3: NEVER INVENT" tone="pink" bodyClassName="p-4">
              <p className="font-bold text-sm sm:text-base">
                Gaps stay &ldquo;To be confirmed&rdquo;. Assumptions are not facts.
              </p>
            </TerminalWindow>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <TerminalWindow
              title="~/anatomy_of_four_words.md"
              tone="yellow"
              className="flex-1"
              bodyClassName="p-6 space-y-4"
            >
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest">
                  ANATOMY OF FOUR WORDS
                </p>
                <p className="font-display font-bold text-2xl sm:text-3xl mt-1">
                  &ldquo;Build a modern website quickly&rdquo;
                </p>
              </div>
              <ul className="space-y-2.5 text-sm sm:text-base font-medium">
                {ANATOMY_QUESTIONS.map((q) => (
                  <li key={q} className="flex items-start gap-2.5">
                    <span className="inline-block w-2.5 h-2.5 bg-[#111111] mt-1.5 shrink-0" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </TerminalWindow>

            <TerminalWindow title="> OUR SLICE" tone="pink" bodyClassName="p-5">
              <p className="font-bold text-sm sm:text-base leading-relaxed">
                Review a request, never rewrite it. Show what the client{' '}
                <span className="underline decoration-2">SAID</span>, what is still{' '}
                <span className="underline decoration-2">FOGGY</span>, and what nobody has{' '}
                <span className="underline decoration-2">DECIDED</span>.
              </p>
            </TerminalWindow>
          </div>
        </div>
      </section>

      {/* SECTION 02: WHO FEELS THIS PAIN */}
      <section className="space-y-6">
        <SectionHeader
          number="02"
          path="braket@unfog:~/02"
          lead="WHO FEELS THIS"
          accentWord="pain"
          accentColor="blue"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PERSONAS.map((persona) => (
            <TerminalWindow
              key={persona.title}
              title={persona.title}
              tone={persona.tone}
              bodyClassName="p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <p className="text-sm font-medium leading-snug">{persona.who}</p>
                <div className="bg-[#141416] text-[#5CE67D] font-mono text-xs p-3 border-2 border-[#111111] leading-relaxed">
                  {persona.quote}
                </div>
              </div>
              <div className="space-y-2.5 text-sm border-t-2 border-[#111111]/20 pt-3">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider block">
                    PAIN
                  </span>
                  <p className="leading-snug">{persona.pain}</p>
                </div>
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider block">
                    NEED
                  </span>
                  <p className="font-bold leading-snug">{persona.need}</p>
                </div>
              </div>
            </TerminalWindow>
          ))}
        </div>

        <TerminalWindow
          title="braket@unfog ~ where-it-happens"
          tone="terminal"
          bodyClassName="p-5 font-mono text-xs sm:text-sm space-y-1.5"
        >
          <div className="flex flex-wrap gap-x-4">
            <span className="text-[#FF7EB6] w-20 shrink-0">$ input</span>
            <span className="text-white">one pasted message, nothing else</span>
          </div>
          <div className="flex flex-wrap gap-x-4">
            <span className="text-[#FFE14D] w-20 shrink-0">$ where</span>
            <span className="text-[#5CE67D]">chat and email threads: WhatsApp, DMs, Gmail</span>
          </div>
          <div className="flex flex-wrap gap-x-4">
            <span className="text-[#67B7FF] w-20 shrink-0">$ tools</span>
            <span className="text-[#FFE14D]">none. no forms, no PM tool, no time to ask twice</span>
          </div>
          <div className="flex flex-wrap gap-x-4">
            <span className="text-[#B892FF] w-20 shrink-0">$ gap</span>
            <span className="text-white">
              message received ... work started{' '}
              <span className="text-[#FF7EB6] font-bold">&lt;- UnFOG sits here</span>
            </span>
          </div>
        </TerminalWindow>
      </section>

      {/* SECTION 03: SOLUTION — RECEIPTS, NOT GUESSES */}
      <section className="space-y-6">
        <SectionHeader
          number="03"
          path="braket@unfog:~/03"
          lead="SOLUTION: RECEIPTS, NOT"
          accentWord="guesses"
          accentColor="pink"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <TerminalWindow title="braket@unfog ~ paste" tone="terminal">
              <p className="font-display font-bold text-2xl sm:text-3xl text-[#FFE14D] leading-tight">
                Paste one messy request.
              </p>
              <p className="font-display font-bold text-xl sm:text-2xl text-white leading-tight mt-1">
                Get a brief you can trust, and the questions to send back.
              </p>
            </TerminalWindow>

            <div className="brutal-border brutal-shadow-sm bg-white p-4 font-mono text-xs sm:text-sm leading-relaxed">
              &ldquo;need a modern website for my bakery ASAP. Home, Menu, Contact pages. I&rsquo;ll
              send the photos.&rdquo;
            </div>

            <TerminalWindow title="> CONFIRMED" tone="green" bodyClassName="p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <LabelBadge label="CONFIRMED" />
                <span>Pages: Home, Menu, Contact</span>
                <span className="font-mono text-xs bg-white/80 px-2 py-0.5 border border-[#111111]">
                  quote: &ldquo;Home, Menu, Contact pages&rdquo;
                </span>
              </div>
            </TerminalWindow>

            <TerminalWindow title="> UNCLEAR" tone="yellow" bodyClassName="p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <LabelBadge label="UNCLEAR" />
                <span>&ldquo;modern&rdquo; = which style? &ldquo;ASAP&rdquo; = which date?</span>
              </div>
            </TerminalWindow>

            <TerminalWindow title="> MISSING" tone="pink" bodyClassName="p-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                <LabelBadge label="MISSING" />
                <span>Who writes menu text? Online ordering? Budget? Domain &amp; hosting?</span>
              </div>
            </TerminalWindow>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-4">
            <TerminalWindow title="> 1. RECEIPT VERIFIER" tone="blue" bodyClassName="p-5">
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                Every Confirmed item must quote the request verbatim.{' '}
                <strong>Plain deterministic code, not AI, checks that the quote really exists.</strong>{' '}
                No receipt, no Confirmed.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> 2. COMPILED, NOT WRITTEN" tone="green" bodyClassName="p-5">
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                The brief and deliverables checklist are assembled from verified items using
                deterministic templates only. The AI never writes brief prose, so it cannot invent
                requirements.
              </p>
            </TerminalWindow>

            <TerminalWindow title="> 3. COLLAPSE QUESTIONS" tone="orange" bodyClassName="p-5">
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                A vague word sits in superposition: many possible meanings. Each Collapse Question
                offers A / B / C options; one client reply collapses it to a concrete decision.
                (Hence <strong>BraKet</strong>.)
              </p>
            </TerminalWindow>

            <TerminalWindow title="> 4. GO / HOLD GATE" tone="violet" bodyClassName="p-5">
              <p className="text-sm sm:text-base font-medium leading-relaxed">
                One glance tells the builder: safe to start today (<strong>GO</strong>), or{' '}
                <strong>HOLD</strong> until blocking decisions are answered.
              </p>
            </TerminalWindow>
          </div>
        </div>
      </section>

      {/* SECTION 04: THE COMPLETE WORKFLOW */}
      <section className="space-y-6">
        <SectionHeader
          number="04"
          path="braket@unfog:~/04"
          lead="THE COMPLETE"
          accentWord="workflow"
          accentColor="green"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((step) => (
            <TerminalWindow
              key={step.num}
              title={step.path}
              tone={step.tone}
              bodyClassName="p-5 space-y-2.5"
            >
              <h3 className="font-display font-bold text-xl tracking-tight">{step.num}</h3>
              <p className="text-sm font-medium leading-relaxed">{step.desc}</p>
            </TerminalWindow>
          ))}

          {/* 8th Grid Cell: Iconic zsh mantra from Slide 5 */}
          <TerminalWindow
            title="zsh"
            tone="terminal"
            bodyClassName="p-5 font-mono text-sm flex flex-col justify-center space-y-2"
          >
            <div className="text-[#5CE67D]">$ model --suggest</div>
            <div className="text-[#FFE14D]">$ code --verify</div>
            <div className="text-[#B892FF]">$ you --decide</div>
            <div className="text-[#A1A1AA] pt-2"># in that order</div>
          </TerminalWindow>
        </div>
      </section>

      {/* SECTION 05: THREE SHIPPED IMPROVEMENTS + CTA */}
      <section className="space-y-6">
        <SectionHeader
          number="05"
          path="braket@unfog:~/05"
          lead="BUILT FOR REAL"
          accentWord="freelancers"
          accentColor="orange"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TerminalWindow title="> IMPROVEMENT 1: REPLY LOOP" tone="blue" bodyClassName="p-5 space-y-3">
            <RefreshCw className="w-6 h-6 text-[#111111]" />
            <h3 className="font-display font-bold text-xl">Brief v1 → v2 + Diff</h3>
            <p className="text-sm font-medium leading-relaxed">
              Paste the client&rsquo;s WhatsApp or email reply back into UnFOG. Items collapse from
              Missing/Unclear to Confirmed with the answer as the verified quote, flipping HOLD to
              GO live.
            </p>
          </TerminalWindow>

          <TerminalWindow title="> IMPROVEMENT 2: HINGLISH MODE" tone="green" bodyClassName="p-5 space-y-3">
            <Languages className="w-6 h-6 text-[#111111]" />
            <h3 className="font-display font-bold text-xl">English + Hinglish Lexicon</h3>
            <p className="text-sm font-medium leading-relaxed">
              Understands &ldquo;jaldi&rdquo;, &ldquo;thoda modern&rdquo;, &ldquo;simple sa&rdquo;,
              &ldquo;kam budget&rdquo;, &ldquo;wagera&rdquo; and mixed-language messages — plus
              exports friendly Hinglish client replies.
            </p>
          </TerminalWindow>

          <TerminalWindow title="> IMPROVEMENT 3: QUESTION PACK" tone="pink" bodyClassName="p-5 space-y-3">
            <MessageSquareQuote className="w-6 h-6 text-[#111111]" />
            <h3 className="font-display font-bold text-xl">One-Tap A / B / C Export</h3>
            <p className="text-sm font-medium leading-relaxed">
              Every blocking gap gets concrete A / B / C choices and copies in one click as WhatsApp
              text, Email, or Markdown — so clients settle scope in a single reply.
            </p>
          </TerminalWindow>
        </div>

        {/* Final CTA Banner */}
        <TerminalWindow
          title="braket@unfog ~ launch"
          tone="yellow"
          shadow="lg"
          bodyClassName="p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase bg-white px-2.5 py-1 border-2 border-[#111111]">
              <Terminal className="w-3.5 h-3.5" />
              Ready in under 30 seconds · Zero signup required
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight">
              Paste a messy client message and test the Receipt Verifier yourself.
            </h2>
            <p className="text-sm sm:text-base font-medium">
              Includes 4 realistic sample briefs, live Reply Loop v1→v2 diffing, hallucination
              guard testing, and our live 30-request benchmark runner.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/app">
              <BrutalButton variant="black" size="lg">
                <FileCheck2 className="w-4 h-4" />
                Launch Review Studio
              </BrutalButton>
            </Link>
            <Link to="/benchmarks">
              <BrutalButton variant="white" size="lg">
                <FlaskConical className="w-4 h-4" />
                Run 30-Test Bench
              </BrutalButton>
            </Link>
          </div>
        </TerminalWindow>

        {/* Grounded Verification Principles Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="brutal-border bg-white p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-mono text-xs font-bold uppercase">0 Unsupported Confirmed Items</p>
              <p className="text-xs text-[#444444] mt-0.5">
                Enforced programmatically by the Receipt Verifier on every extraction.
              </p>
            </div>
          </div>
          <div className="brutal-border bg-white p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-mono text-xs font-bold uppercase">Local-First Privacy</p>
              <p className="text-xs text-[#444444] mt-0.5">
                Emails, phones, and UPI IDs are masked in your browser before any API call.
              </p>
            </div>
          </div>
          <div className="brutal-border bg-white p-4 flex items-start gap-3">
            <Terminal className="w-5 h-5 shrink-0 mt-0.5 text-[#111111]" />
            <div>
              <p className="font-mono text-xs font-bold uppercase">Offline Rules Fallback</p>
              <p className="text-xs text-[#444444] mt-0.5">
                Works instantaneously without an API key via our deterministic EN + Hinglish engine.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
