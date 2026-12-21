import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

const ROADMAP = [
  {
    hash: 'a1f3c9e',
    tag: 'round-1',
    color: 'text-[#FFE14D]',
    text: 'plan: problem, users, workflow, architecture',
    status: 'DONE',
  },
  {
    hash: '7b2d04a',
    tag: 'round-2',
    color: 'text-[#5CE67D]',
    text: 'build: end-to-end review, Receipt Verifier, live link',
    status: 'SHIPPED',
  },
  {
    hash: 'c90e1b7',
    tag: 'round-3',
    color: 'text-[#67B7FF]',
    text: 'finish: reply loop (v1->v2 diff), Hinglish mode, A/B/C question pack, 30-request test set',
    status: 'SHIPPED',
  },
  {
    hash: '4d8a6f2',
    tag: 'v1.1',
    color: 'text-[#FF9F43]',
    text: 'project-type packs (app, design, content) + more Indian languages',
    status: 'NEXT',
  },
  {
    hash: 'e5b17c3',
    tag: 'v2.0',
    color: 'text-[#B892FF]',
    text: 'shareable zero-account client answer link + WhatsApp/Gmail browser extension',
    status: 'PLANNED',
  },
  {
    hash: '0f9a3d8',
    tag: 'v3.0',
    color: 'text-[#FF7EB6]',
    text: 'on-device WebGPU extractor + confirmed-scope estimate / SOW export',
    status: 'LONG TERM',
  },
];

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      <SectionHeader
        number="11"
        path="braket@unfog:~/about"
        lead="TEAM AND PARTICIPANT"
        accentWord="details"
        accentColor="yellow"
      />

      {/* Team BraKet + Founders (Direct from Slide 8 & 12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <TerminalWindow
          title="braket@unfog ~ whoami"
          tone="terminal"
          className="lg:col-span-5"
          bodyClassName="p-6 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#FFE14D]">
              TEAM NAME
            </span>
            <h1 className="font-display font-bold text-5xl sm:text-6xl text-white tracking-tight">
              BraKet
            </h1>
            <p className="font-mono text-sm font-bold text-[#5CE67D]">
              &lt;messy request | clear brief&gt;
            </p>
            <p className="text-sm text-[#D4D4D8] leading-relaxed">
              From Dirac bra-ket notation, written <code>&lt;a|b&gt;</code>: the link between two
              states. A vague client phrase sits in superposition across dozens of possible
              meanings — UnFOG collapses it into one confirmed decision.
            </p>
            <div className="font-mono text-xs space-y-1 text-[#FFE14D] pt-2">
              <div>PROBLEM: BriefReady Project Brief Review</div>
              <div>PRINCIPLE: NO RECEIPT, NO FACT.</div>
            </div>
          </div>

          <div className="font-display font-bold text-2xl text-[#FFE14D] tracking-tight pt-3 border-t border-[#2E2E34]">
            NO RECEIPT, NO FACT.
          </div>
        </TerminalWindow>

        <div className="lg:col-span-7 space-y-5">
          <TerminalWindow title="~/ishan_narayan_shukla.md" tone="blue" bodyClassName="p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-2xl">ISHAN NARAYAN SHUKLA</h2>
                <p className="font-mono text-xs font-bold uppercase mt-0.5">
                  Role: AI + Core Engine Lead
                </p>
              </div>
              <a
                href="mailto:ishanshukla08072007@gmail.com"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-white px-2.5 py-1 border-2 border-[#111111] hover:bg-[#FFE14D]"
              >
                <Mail className="w-3.5 h-3.5" />
                ishanshukla08072007@gmail.com
              </a>
            </div>
            <p className="text-sm font-medium">
              Computer Science and Engineering with Specialization in Quantum Technologies ·{' '}
              <strong>IIIT Manipur</strong>
            </p>
            <ul className="font-mono text-xs space-y-1 pt-2 border-t border-[#111111]/20">
              <li>■ Extraction prompts, strict Zod JSON schema &amp; swappable LLM adapter</li>
              <li>■ Receipt Verifier &amp; Go / Hold readiness gate logic</li>
              <li>■ Serverless API, PII masking, offline rules fallback &amp; Reply Loop (v1→v2)</li>
              <li>■ 30-request Vitest reliability benchmark suite</li>
            </ul>
          </TerminalWindow>

          <TerminalWindow title="~/sanu_mishra.md" tone="green" bodyClassName="p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-2xl">SANU MISHRA</h2>
                <p className="font-mono text-xs font-bold uppercase mt-0.5">
                  Role: Product + Frontend Lead
                </p>
              </div>
              <a
                href="mailto:mishrasanuu@gmail.com"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-white px-2.5 py-1 border-2 border-[#111111] hover:bg-[#FFE14D]"
              >
                <Mail className="w-3.5 h-3.5" />
                mishrasanuu@gmail.com
              </a>
            </div>
            <p className="text-sm font-medium">
              Computer Science and Engineering · <strong>UCER Prayagraj</strong>
            </p>
            <ul className="font-mono text-xs space-y-1 pt-2 border-t border-[#111111]/20">
              <li>■ Review Studio UX: highlighted original wording + linked verification cards</li>
              <li>■ Editable compiled brief, deliverables checklist &amp; one-click copy/export</li>
              <li>■ Neo-Brutalist design system, keyboard &amp; contrast accessibility</li>
              <li>■ Hinglish vague-word lexicon &amp; one-tap A/B/C Question Pack</li>
            </ul>
          </TerminalWindow>
        </div>
      </div>

      {/* Scope Transparency & Stack Disclosure (Slide 7 & Slide 9) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <TerminalWindow title="> IN SCOPE" tone="yellow" bodyClassName="p-5 space-y-2.5">
          <h3 className="font-display font-bold text-xl">Focused by Design</h3>
          <p className="text-sm font-medium leading-relaxed">
            One messy text request in, one receipt-verified brief out. Drafts live privately in your
            browser&rsquo;s <code>localStorage</code>. Works offline in deterministic rules-only mode
            or via the optional serverless LLM adapter.
          </p>
        </TerminalWindow>

        <TerminalWindow title="> OUT OF SCOPE (HONEST LIMITS)" tone="orange" bodyClassName="p-5 space-y-2.5">
          <h3 className="font-display font-bold text-xl">What We Deliberately Skip</h3>
          <p className="text-sm font-medium leading-relaxed">
            No user accounts, no remote database, no file uploads, no third-party PM integrations,
            and no payment processing. Zero friction between receiving a WhatsApp message and
            sending clear follow-up questions.
          </p>
        </TerminalWindow>

        <TerminalWindow title="> STACK & PRIVACY DISCLOSURE" tone="white" bodyClassName="p-5 space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
            <ShieldCheck className="w-4 h-4" />
            Architecture Summary
          </div>
          <ul className="font-mono text-xs space-y-1.5 text-[#222222]">
            <li>■ React 19 + TypeScript + Vite + Tailwind CSS v4</li>
            <li>■ Zod schema validation + Vitest 30-request suite</li>
            <li>■ Vercel serverless <code>/api/extract</code> (rate-limited, stateless)</li>
            <li>■ Browser PII masking before any network call</li>
          </ul>
        </TerminalWindow>
      </div>

      {/* Future Scope git log --graph (Slide 11) */}
      <div className="space-y-4">
        <SectionHeader
          number="10"
          path="braket@unfog:~/roadmap"
          lead="FUTURE"
          accentWord="scope"
          accentColor="violet"
        />

        <TerminalWindow
          title="braket@unfog ~ git log --graph (roadmap)"
          tone="terminal"
          bodyClassName="p-5 sm:p-6 font-mono text-xs sm:text-sm space-y-2.5 overflow-x-auto"
        >
          {ROADMAP.map((item) => (
            <div key={item.hash} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className={`${item.color} font-bold`}>* {item.hash}</span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#232327] text-white border border-[#3F3F46]">
                {item.tag}
              </span>
              <span className="text-[#FAF5E8] flex-1 min-w-[220px]">{item.text}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FFE14D] text-[#111111]">
                {item.status}
              </span>
            </div>
          ))}
        </TerminalWindow>
      </div>

      {/* Footer Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 brutal-border bg-white p-6">
        <div>
          <h3 className="font-display font-bold text-2xl">Explore the Source &amp; Try UnFOG</h3>
          <p className="text-sm text-[#333333] mt-1">
            Public GitHub repository with full engine source, serverless adapter, and 30-request
            Vitest suite.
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
  );
}
