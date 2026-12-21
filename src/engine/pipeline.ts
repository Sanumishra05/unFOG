import { buildCollapseQuestions, compileBrief } from './compiler';
import { extractWithRules } from './rulesExtractor';
import { scanRequest } from './scanner';
import {
  ExtractionResponseSchema,
  type BriefReview,
  type EngineMode,
  type ProjectPack,
  type RawExtractedItem,
} from './types';
import { verifyExtraction } from './verifier';

export interface ReviewOptions {
  title?: string;
  pack?: ProjectPack;
  piiMaskEnabled?: boolean;
  hinglishMode?: boolean;
  preferAi?: boolean;
  /** Optional injected candidates (used for testing / hallucination guard demos). */
  extraCandidates?: RawExtractedItem[];
}

function inferProjectTitle(text: string, pack: ProjectPack): string {
  const cleaned = text.replace(/\[(?:EMAIL|PHONE|UPI)_\d+\]/g, '').trim();
  const forMatch = cleaned.match(
    /(?:website|site|app|store|shop|landing\s+page|portfolio|redesign|branding)\s+for\s+(?:my\s+|our\s+|a\s+)?([a-zA-Z0-9\s&'-]{2,32})/i
  );
  if (forMatch) {
    const subject = forMatch[1].replace(/\b(asap|quickly|urgent|soon|jaldi)\b/gi, '').trim();
    if (subject.length >= 2) {
      const cap = subject.charAt(0).toUpperCase() + subject.slice(1);
      return `${cap} ${pack === 'app' ? 'App' : pack === 'design' ? 'Design' : pack === 'content' ? 'Content' : 'Website'}`;
    }
  }
  const hinglishMatch = cleaned.match(/([a-zA-Z0-9\s]{3,28})\s+ke\s+liye/i);
  if (hinglishMatch) {
    const subject = hinglishMatch[1].replace(/\b(bhai|ek|modern|simple|website|bana|do)\b/gi, '').trim();
    if (subject.length >= 2) {
      return `${subject.charAt(0).toUpperCase() + subject.slice(1)} Project`;
    }
  }
  const packNames: Record<ProjectPack, string> = {
    website: 'Website Project Brief',
    app: 'App Project Brief',
    design: 'Design Project Brief',
    content: 'Content Project Brief',
  };
  return packNames[pack];
}

async function tryServerExtraction(
  maskedText: string,
  pack: ProjectPack,
  hinglishMode: boolean
): Promise<{ items: RawExtractedItem[]; providerLabel: string } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: maskedText,
        pack,
        hinglishMode,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;
    const json = await res.json();
    const parsed = ExtractionResponseSchema.safeParse(json);
    if (!parsed.success || parsed.data.items.length === 0) return null;

    return {
      items: parsed.data.items.map((item) => ({ ...item, source: 'ai' as const })),
      providerLabel: parsed.data.model
        ? `Hybrid AI (${parsed.data.provider ?? 'LLM'}: ${parsed.data.model}) + Receipt Verifier`
        : 'Hybrid AI + Receipt Verifier',
    };
  } catch {
    return null;
  }
}

/**
 * Synchronous deterministic pipeline (used in offline fallback, live benchmarks, and Vitest).
 */
export function reviewBriefDeterministic(
  rawText: string,
  options: ReviewOptions = {}
): BriefReview {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const pack = options.pack ?? 'website';
  const piiMaskEnabled = options.piiMaskEnabled ?? true;

  // Stage 1: SCAN (in browser, zero AI)
  const scan = scanRequest(rawText, piiMaskEnabled);
  const hinglishMode = options.hinglishMode ?? scan.hasHinglish;

  // Stage 2: EXTRACT (deterministic EN + Hinglish rules)
  const ruleItems = extractWithRules(scan.maskedText, scan, pack);
  const combinedCandidates = [...ruleItems, ...(options.extraCandidates ?? [])];

  // Stage 3: VERIFY (Receipt Verifier — NO RECEIPT, NO FACT)
  const { items, auditLog, gate } = verifyExtraction(
    combinedCandidates,
    scan.maskedText,
    pack,
    1
  );

  // Stage 4: COMPILE (templates only, zero AI prose)
  const title = options.title?.trim() || inferProjectTitle(scan.maskedText, pack);
  const brief = compileBrief(title, 1, items, gate);
  const questions = buildCollapseQuestions(items, pack);

  const now = new Date().toISOString();
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    id: `unfog-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    pack,
    version: 1,
    createdAt: now,
    updatedAt: now,
    engineMode: 'rules-only',
    providerLabel: 'Deterministic Rules Engine + Receipt Verifier (Offline-Ready)',
    piiMaskEnabled,
    hinglishMode,
    scan,
    items,
    auditLog,
    gate,
    brief,
    questions,
    replyHistory: [],
    processingMs: Math.max(1, Math.round((end - start) * 10) / 10),
  };
}

/**
 * Full async UnFOG pipeline:
 * 1. SCAN in browser (mask PII BEFORE any network call).
 * 2. Attempt serverless `/api/extract` if preferAi is true, with strict Zod validation.
 * 3. Merge with deterministic rules OR fall back transparently to Rules-Only mode.
 * 4. Run Receipt Verifier over EVERY candidate item (AI and rule alike).
 * 5. Compile template brief + Collapse Questions.
 */
export async function reviewBrief(
  rawText: string,
  options: ReviewOptions = {}
): Promise<BriefReview> {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const pack = options.pack ?? 'website';
  const piiMaskEnabled = options.piiMaskEnabled ?? true;
  const preferAi = options.preferAi ?? true;

  // Stage 1: SCAN (PII masked strictly in browser first)
  const scan = scanRequest(rawText, piiMaskEnabled);
  const hinglishMode = options.hinglishMode ?? scan.hasHinglish;

  // Stage 2: EXTRACT
  const ruleItems = extractWithRules(scan.maskedText, scan, pack);
  let candidates: RawExtractedItem[] = [...ruleItems];
  let engineMode: EngineMode = 'rules-only';
  let providerLabel = 'Deterministic Rules Engine + Receipt Verifier (Offline-Ready)';

  if (preferAi && typeof window !== 'undefined') {
    const serverResult = await tryServerExtraction(scan.maskedText, pack, hinglishMode);
    if (serverResult) {
      // Combine AI suggestions + deterministic rules; Receipt Verifier is the final arbiter!
      candidates = [...serverResult.items, ...ruleItems];
      engineMode = 'hybrid-ai';
      providerLabel = serverResult.providerLabel;
    }
  }

  if (options.extraCandidates?.length) {
    candidates = [...candidates, ...options.extraCandidates];
  }

  // Stage 3: VERIFY
  const { items, auditLog, gate } = verifyExtraction(candidates, scan.maskedText, pack, 1);

  // Stage 4: COMPILE
  const title = options.title?.trim() || inferProjectTitle(scan.maskedText, pack);
  const brief = compileBrief(title, 1, items, gate);
  const questions = buildCollapseQuestions(items, pack);

  const now = new Date().toISOString();
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    id: `unfog-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    pack,
    version: 1,
    createdAt: now,
    updatedAt: now,
    engineMode,
    providerLabel,
    piiMaskEnabled,
    hinglishMode,
    scan,
    items,
    auditLog,
    gate,
    brief,
    questions,
    replyHistory: [],
    processingMs: Math.max(1, Math.round((end - start) * 10) / 10),
  };
}

/**
 * Generates realistic hallucinated AI candidate items (e.g., an LLM inventing
 * a budget or Stripe payment integration that the client never wrote) so users
 * and judges can verify the Receipt Verifier catching and demoting them live!
 */
export function buildHallucinationTestCandidates(): RawExtractedItem[] {
  return [
    {
      id: 'ai-hallucination-1',
      label: 'CONFIRMED',
      category: 'budget',
      slotId: 'budget_revisions',
      title: 'Invented AI Claim: ₹50,000 Fixed Budget',
      summary: 'LLM claimed client agreed to ₹50,000 and 3 revisions.',
      quote: 'our fixed budget is Rs 50,000 with 3 revisions',
      blocking: false,
      source: 'ai',
    },
    {
      id: 'ai-hallucination-2',
      label: 'CONFIRMED',
      category: 'features',
      title: 'Invented AI Claim: Stripe Checkout Included',
      summary: 'LLM assumed online card payments are requested.',
      quote: 'integrate Stripe checkout and subscription billing',
      blocking: false,
      source: 'ai',
    },
  ];
}
