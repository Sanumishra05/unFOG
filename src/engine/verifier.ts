import { getDecisionChecklist, VAGUE_LEXICON } from './lexicon';
import type {
  AuditEntry,
  GoHoldGate,
  ProjectPack,
  RawExtractedItem,
  TextSpan,
  VerifiedReviewItem,
} from './types';

interface NormalizedMap {
  normalized: string;
  /** Maps each character index in `normalized` back to its index in `raw`. */
  indexMap: number[];
}

/**
 * Normalizes whitespace and case while preserving an exact character map back
 * to the original request string so verified receipts highlight accurately.
 */
export function buildNormalizedMap(raw: string): NormalizedMap {
  let normalized = '';
  const indexMap: number[] = [];
  let inWhitespace = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      if (normalized.length > 0 && !inWhitespace) {
        normalized += ' ';
        indexMap.push(i);
        inWhitespace = true;
      }
    } else {
      normalized += ch.toLowerCase();
      indexMap.push(i);
      inWhitespace = false;
    }
  }

  if (normalized.endsWith(' ')) {
    normalized = normalized.slice(0, -1);
    indexMap.pop();
  }

  return { normalized, indexMap };
}

function normalizeQuoteString(quote: string): string {
  return quote
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Deterministic Receipt Lookup:
 * Checks whether `quote` genuinely exists in `sourceText` after case and
 * whitespace normalization. Honest quotes pass; invented/paraphrased quotes fail.
 */
export function findExactReceiptSpan(quote: string | null | undefined, sourceText: string): TextSpan | null {
  if (!quote || !sourceText) return null;
  const cleanQuote = normalizeQuoteString(quote);
  if (cleanQuote.length < 2) return null;

  const { normalized, indexMap } = buildNormalizedMap(sourceText);
  const idx = normalized.indexOf(cleanQuote);
  if (idx === -1) return null;

  const start = indexMap[idx];
  const lastNormIdx = idx + cleanQuote.length - 1;
  const end = (indexMap[lastNormIdx] ?? start) + 1;
  return { start, end };
}

/**
 * Checks if a short confirmed quote is actually just a vague/foggy phrase
 * from the English + Hinglish lexicon without concrete specifics.
 */
export function detectVagueOnlyQuote(quote: string): string | null {
  const trimmed = quote.trim();
  // If the quote includes concrete numbers/dates/currencies, it is not purely vague
  const hasConcreteAnchor =
    /(?:\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|\b\d{4}-\d{2}-\d{2}\b|(?:₹|rs\.?|\$|€|£)\s*\d+|\b\d+\s*(?:k|lakh|pages?|screens?|revisions?|days?|weeks?)\b)/i.test(
      trimmed
    );
  if (hasConcreteAnchor) return null;

  for (const entry of VAGUE_LEXICON) {
    entry.pattern.lastIndex = 0;
    const match = entry.pattern.exec(trimmed);
    if (match) {
      // If the vague phrase represents most of the quote (or the quote is a short vague descriptor)
      const ratio = match[0].length / Math.max(trimmed.length, 1);
      if (ratio >= 0.45 || trimmed.split(/\s+/).length <= 3) {
        return entry.term;
      }
    }
  }
  return null;
}

export interface VerificationOutput {
  items: VerifiedReviewItem[];
  auditLog: AuditEntry[];
  gate: GoHoldGate;
}

export function computeGoHoldGate(items: VerifiedReviewItem[]): GoHoldGate {
  const confirmedCount = items.filter((i) => i.label === 'CONFIRMED').length;
  const unclearCount = items.filter((i) => i.label === 'UNCLEAR').length;
  const missingCount = items.filter((i) => i.label === 'MISSING').length;
  const blockingCount = items.filter(
    (i) => (i.label === 'MISSING' || i.label === 'UNCLEAR') && i.blocking
  ).length;

  const totalChecklistWeight = Math.max(confirmedCount + unclearCount + missingCount, 1);
  const rawScore = Math.round(((confirmedCount + unclearCount * 0.25) / totalChecklistWeight) * 100);
  const readinessScore = blockingCount === 0 ? Math.max(rawScore, 85) : Math.min(rawScore, 75);

  if (blockingCount === 0) {
    return {
      status: 'GO',
      blockingCount: 0,
      confirmedCount,
      unclearCount,
      missingCount,
      readinessScore,
      reason:
        unclearCount > 0 || missingCount > 0
          ? `Safe to start: all blocking decisions have verified receipts (${unclearCount + missingCount} non-blocking detail${unclearCount + missingCount === 1 ? '' : 's'} can be confirmed during review).`
          : 'Safe to start today: every required decision is backed by a verified client receipt.',
    };
  }

  return {
    status: 'HOLD',
    blockingCount,
    confirmedCount,
    unclearCount,
    missingCount,
    readinessScore,
    reason: `Hold before quoting or building: ${blockingCount} blocking decision${blockingCount === 1 ? '' : 's'} still lack a clear client receipt.`,
  };
}

/**
 * Stage 3: THE RECEIPT VERIFIER (Deterministic Code — NO RECEIPT, NO FACT)
 *
 * Implements the exact invariant from Team BraKet Slide 7:
 *   for item in candidate_items:
 *     if item.label in (CONFIRMED, UNCLEAR):
 *       if not found(item.quote, request):
 *         item.label = MISSING       # no receipt -> demoted
 *       elif CONFIRMED and vague(item.quote):
 *         item.label = UNCLEAR       # foggy word -> demoted
 *
 *   Missing items are then reconciled from the fixed Decision Checklist so
 *   unmentioned gaps are never silently skipped.
 */
export function verifyExtraction(
  candidates: RawExtractedItem[],
  sourceText: string,
  pack: ProjectPack = 'website',
  originVersion = 1
): VerificationOutput {
  const verifiedItems: VerifiedReviewItem[] = [];
  const auditLog: AuditEntry[] = [];
  const seenKeys = new Set<string>();

  candidates.forEach((raw, index) => {
    const itemId = raw.id || `item-${originVersion}-${index + 1}`;
    const candidateLabel = raw.label;
    let finalLabel = raw.label;
    let span: TextSpan | null = null;
    let verified = false;
    let demoted = false;
    let demotionReason: string | undefined;
    let quote: string | null = raw.quote?.trim() || null;
    let vagueTerm: string | null = raw.vagueTerm ?? null;
    let blocking = raw.blocking;

    if (candidateLabel === 'CONFIRMED' || candidateLabel === 'UNCLEAR') {
      span = findExactReceiptSpan(quote, sourceText);

      if (!span) {
        // CORE INVARIANT: NO RECEIPT, NO FACT
        finalLabel = 'MISSING';
        verified = false;
        demoted = true;
        demotionReason =
          'No receipt found in source request — demoted to MISSING by Receipt Verifier.';
        blocking = true;
        quote = null;
      } else {
        // Normalize quote to the exact slice from sourceText
        quote = sourceText.slice(span.start, span.end);
        verified = true;

        if (candidateLabel === 'CONFIRMED') {
          const detectedVague = detectVagueOnlyQuote(quote);
          if (detectedVague) {
            finalLabel = 'UNCLEAR';
            vagueTerm = detectedVague;
            demoted = true;
            demotionReason = `Quote contains foggy phrasing ("${detectedVague}") — demoted from CONFIRMED to UNCLEAR.`;
            const lexMatch = VAGUE_LEXICON.find((v) => v.term === detectedVague);
            blocking = lexMatch?.blocking ?? raw.blocking;
          }
        }
      }
    } else {
      // MISSING item — verified by definition as an acknowledged unknown
      verified = true;
      quote = null;
    }

    const dedupeKey = `${finalLabel}:${raw.category}:${(quote || raw.slotId || raw.title).toLowerCase()}`;
    auditLog.push({
      id: `audit-${itemId}`,
      itemId,
      title: raw.title,
      candidateLabel,
      finalLabel,
      quote,
      source: raw.source,
      verified,
      demoted,
      reason: demoted
        ? demotionReason!
        : finalLabel === 'MISSING'
          ? 'Marked MISSING (no claim made).'
          : `Verified verbatim receipt at chars ${span!.start}–${span!.end}.`,
      span,
    });

    if (seenKeys.has(dedupeKey)) {
      return;
    }
    seenKeys.add(dedupeKey);

    verifiedItems.push({
      id: itemId,
      label: finalLabel,
      category: raw.category,
      slotId: raw.slotId,
      title: raw.title,
      summary: demoted && finalLabel === 'MISSING'
        ? `${raw.summary} [Demoted: quote not found in original request — To be confirmed]`
        : raw.summary,
      quote,
      receiptSpan: span,
      vagueTerm,
      blocking,
      source: raw.source,
      verified,
      demoted,
      demotionReason,
      originVersion,
    });
  });

  // Reconcile against the Fixed Decision Checklist (Slide 7:
  // "Missing items come from a fixed decision checklist, not from the model.")
  const checklist = getDecisionChecklist(pack);
  const confirmedSlots = new Set(
    verifiedItems
      .filter((i) => i.label === 'CONFIRMED' && i.slotId)
      .map((i) => i.slotId as string)
  );
  const confirmedCategories = new Set(
    verifiedItems.filter((i) => i.label === 'CONFIRMED').map((i) => i.category)
  );
  const existingMissingSlots = new Set(
    verifiedItems
      .filter((i) => i.label === 'MISSING' && i.slotId)
      .map((i) => i.slotId as string)
  );

  for (const slot of checklist) {
    // Special care for content_supply: photos alone does NOT satisfy text copy!
    const isCoveredBySlot = confirmedSlots.has(slot.slotId);
    const isCoveredByCategory =
      slot.slotId !== 'content_supply' &&
      slot.slotId !== 'pages_scope' &&
      confirmedCategories.has(slot.category);

    if (!isCoveredBySlot && !isCoveredByCategory && !existingMissingSlots.has(slot.slotId)) {
      const missingId = `slot-${slot.slotId}`;
      // If there's already a blocking UNCLEAR item in the exact same category (e.g. "ASAP" for timeline),
      // still list the Missing concrete decision so it stays explicitly "To be confirmed".
      verifiedItems.push({
        id: missingId,
        label: 'MISSING',
        category: slot.category,
        slotId: slot.slotId,
        title: slot.title,
        summary: slot.missingSummary,
        quote: null,
        receiptSpan: null,
        vagueTerm: null,
        blocking: slot.blocking,
        source: 'rule',
        verified: true,
        demoted: false,
        originVersion,
      });

      auditLog.push({
        id: `audit-${missingId}`,
        itemId: missingId,
        title: slot.title,
        candidateLabel: 'MISSING',
        finalLabel: 'MISSING',
        quote: null,
        source: 'rule',
        verified: true,
        demoted: false,
        reason: `Fixed Decision Checklist slot "${slot.slotId}" has no verified receipt — marked MISSING.`,
        span: null,
      });
    }
  }

  const gate = computeGoHoldGate(verifiedItems);

  return {
    items: verifiedItems,
    auditLog,
    gate,
  };
}
