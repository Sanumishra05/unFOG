import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import { BrutalButton } from '@/components/ui/BrutalButton';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

const ROADMAP = [
  {
    hash: 'a1f3c9e',
    tag: 'round-1',
    color: 'text-[#FACC15]',
    text: 'plan: problem, users, workflow, architecture',
    status: 'DONE',
  },
  {
    hash: '7b2d04a',
    tag: 'round-2',
    color: 'text-[#4ADE80]',
    text: 'build: end-to-end review, Receipt Verifier, live link',
    status: 'SHIPPED',
  },
  {
    hash: 'c90e1b7',
    tag: 'round-3',
    color: 'text-[#4ADE80]',
    text: 'finish: reply loop (v1->v2 diff), Hinglish mode, A/B/C question pack, 30-request test set',
    status: 'SHIPPED',
  },
  {
    hash: '4d8a6f2',
    tag: 'v1.1',
    color: 'text-[#FACC15]',
    text: 'project-type packs (app, design, content) + more Indian languages',
    status: 'NEXT',
  },
  {
    hash: 'e5b17c3',
    tag: 'v2.0',
    color: 'text-[#FB7185]',
    text: 'shareable zero-account client answer link + WhatsApp/Gmail browser extension',
    status: 'PLANNED',
  },
  {
    hash: '0f9a3d8',
    tag: 'v3.0',
    color: 'text-[#A1A1AA]',
    text: 'on-device WebGPU extractor + confirmed-scope estimate / SOW export',
    status: 'LONG TERM',
  },
];

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12 w-full">
      <SectionHeader
        number="11"
        path="braket@unfog:~/about"
        lead="TEAM AND PARTICIPANT"
        accentWord="details"
        accentColor="yellow"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <TerminalWindow
          title="braket@unfog ~ whoami"
          tone="terminal"
          className="lg:col-span-5"
          bodyClassName="p-6 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#FACC15]">
              TEAM NAME
            </span>
            <h1 className="font-cinema italic font-black text-6xl text-white tracking-tight leading-none">
              BraKet
            </h1>
            <p className="font-mono text-sm font-bold text-[#4ADE80]">
              &lt;messy request | clear brief&gt;
            </p>
            <p className="text-sm text-[#D4D4D8] leading-relaxed">
              From Dirac bra-ket notation, written <code className="text-[#FACC15]">&lt;a|b&gt;</code>:
              the link between two states. A vague client phrase sits in superposition across dozens
              of possible meanings — UnFOG collapses it into one confirmed decision.
            </p>
            <div className="font-mono text-xs space-y-1 text-[#FACC15] pt-2">
              <div>PROBLEM: BriefReady Project Brief Review</div>
              <div>PRINCIPLE: NO RECEIPT, NO FACT.</div>
            </div>
          </div>

          <div className="font-cinema italic font-black text-3xl text-[#FACC15] tracking-tight pt-3 border-t border-[#27272E]">
            NO RECEIPT, NO FACT.
          </div>
        </TerminalWindow>

        <div className="lg:col-span-7 space-y-5">
          <TerminalWindow title="~/ishan_narayan_shukla.md" tone="white" bodyClassName="p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-cinema italic font-black text-3xl text-white tracking-tight">
                  ISHAN NARAYAN SHUKLA
                </h2>
                <p className="font-mono text-xs font-bold uppercase text-[#FACC15] mt-0.5">
                  Role: AI + Core Engine Lead
                </p>
              </div>
              <a
                href="mailto:ishanshukla08072007@gmail.com"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#0D0D0F] text-[#F5F5F0] px-2.5 py-1 border border-[#3F3F46] rounded-[3px] hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                <Mail className="w-3.5 h-3.5" />
                ishanshukla08072007@gmail.com
              </a>
            </div>
            <p className="text-sm text-[#D4D4D8]">
              Computer Science and Engineering with Specialization in Quantum Technologies ·{' '}
              <strong className="text-white">IIIT Manipur</strong>
            </p>
            <ul className="font-mono text-xs text-[#D4D4D8] space-y-1 pt-2 border-t border-[#27272E]">
              <li>■ Extraction prompts, strict Zod JSON schema &amp; swappable LLM adapter</li>
              <li>■ Receipt Verifier &amp; Go / Hold readiness gate logic</li>
              <li>■ Serverless API, PII masking, offline rules fallback &amp; Reply Loop (v1→v2)</li>
              <li>■ 30-request Vitest reliability benchmark suite</li>
            </ul>
          </TerminalWindow>

          <TerminalWindow title="~/sanu_mishra.md" tone="white" bodyClassName="p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-cinema italic font-black text-3xl text-white tracking-tight">
                  SANU MISHRA
                </h2>
                <p className="font-mono text-xs font-bold uppercase text-[#4ADE80] mt-0.5">
                  Role: Product + Frontend Lead
                </p>
              </div>
              <a
                href="mailto:mishrasanuu@gmail.com"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#0D0D0F] text-[#F5F5F0] px-2.5 py-1 border border-[#3F3F46] rounded-[3px] hover:border-[#FACC15] hover:text-[#FACC15]"
              >
                <Mail className="w-3.5 h-3.5" />
                mishrasanuu@gmail.com
              </a>
            </div>
            <p className="text-sm text-[#D4D4D8]">
              Computer Science and Engineering · <strong className="text-white">UCER Prayagraj</strong>
            </p>
            <ul className="font-mono text-xs text-[#D4D4D8] space-y-1 pt-2 border-t border-[#27272E]">
              <li>■ Review Studio UX: highlighted original wording + linked verification cards</li>
              <li>■ Editable compiled brief, deliverables checklist &amp; one-click copy/export</li>
              <li>■ Neo-Brutalist design system, keyboard &amp; contrast accessibility</li>
              <li>■ Hinglish vague-word lexicon &amp; one-tap A/B/C Question Pack</li>
            </ul>
          </TerminalWindow>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <TerminalWindow title="> IN SCOPE" tone="green" bodyClassName="p-5 space-y-2.5">
          <h3 className="font-cinema italic font-black text-2xl uppercase text-[#4ADE80]">
            Focused by Design
          </h3>
          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            One messy text request in, one receipt-verified brief out. Drafts live privately in your
            browser&rsquo;s <code className="text-[#FACC15]">localStorage</code>. Works offline in
            deterministic rules-only mode or via the optional serverless LLM adapter.
          </p>
        </TerminalWindow>

        <TerminalWindow title="> OUT OF SCOPE (HONEST LIMITS)" tone="violet" bodyClassName="p-5 space-y-2.5">
          <h3 className="font-cinema italic font-black text-2xl uppercase text-[#FB7185]">
            What We Deliberately Skip
          </h3>
          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            No user accounts, no remote database, no file uploads, no third-party PM integrations,
            and no payment processing. Zero friction between receiving a WhatsApp message and
            sending clear follow-up questions.
          </p>
        </TerminalWindow>

        <TerminalWindow title="> STACK & PRIVACY DISCLOSURE" tone="white" bodyClassName="p-5 space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#FACC15]">
            <ShieldCheck className="w-4 h-4" />
            Architecture Summary
          </div>
          <ul className="font-mono text-xs space-y-1.5 text-[#D4D4D8]">
            <li>■ React 19 + TypeScript + Vite + Tailwind CSS v4</li>
            <li>■ Zod schema validation + Vitest 30-request suite</li>
            <li>■ Vercel serverless <code className="text-[#4ADE80]">/api/extract</code> (rate-limited, stateless)</li>
            <li>■ Browser PII masking before any network call</li>
          </ul>
        </TerminalWindow>
      </div>

      <div className="space-y-4">
        <SectionHeader
          number="10"
          path="braket@unfog:~/roadmap"
          lead="FUTURE"
          accentWord="scope"
          accentColor="pink"
        />

        <TerminalWindow
          title="braket@unfog ~ git log --graph (roadmap)"
          tone="terminal"
          bodyClassName="p-5 sm:p-6 font-mono text-xs sm:text-sm space-y-2.5 overflow-x-auto"
        >
          {ROADMAP.map((item) => (
            <div key={item.hash} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className={`${item.color} font-bold`}>* {item.hash}</span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#1D1D24] text-[#F5F5F0] border border-[#32323B] rounded-[2px]">
                {item.tag}
              </span>
              <span className="text-[#E4E4E7] flex-1 min-w-[220px]">{item.text}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FACC15] text-[#09090B] rounded-[2px]">
                {item.status}
              </span>
            </div>
          ))}
        </TerminalWindow>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#09090B] rounded-[4px] bg-[#F4EFE2] text-[#09090B] p-6 shadow-[6px_6px_0_#000000]">
        <div>
          <h3 className="font-cinema italic font-black text-3xl uppercase">
            Explore the Source &amp; Try UnFOG
          </h3>
          <p className="text-sm text-[#27272A] mt-1 font-medium">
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
          <a href="https://github.com/Sanumishra05/unFOG" target="_blank" rel="noreferrer">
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
