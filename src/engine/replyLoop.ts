import { buildCollapseQuestions, compileBrief } from './compiler';
import { extractWithRules } from './rulesExtractor';
import { scanRequest } from './scanner';
import type {
  BriefReview,
  ReplyDiff,
  ReplyDiffEntry,
  VerifiedReviewItem,
} from './types';
import { computeGoHoldGate, findExactReceiptSpan } from './verifier';

interface OptionSelection {
  questionNum: number;
  optionKey: 'A' | 'B' | 'C';
  rawMatch: string;
}

/**
 * Parses compact client option answers like "1A, 2B, 3C", "Q1: B", "1) A", "1 - B".
 */
function parseOptionSelections(replyText: string): OptionSelection[] {
  const results: OptionSelection[] = [];
  const regex = /(?:^|[\s,;/\n])(?:q|question\s*)?(\d{1,2})\s*(?:[:)\-.]|\s)?\s*([ABC])\b/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(replyText)) !== null) {
    const num = Number.parseInt(match[1], 10);
    const key = match[2].toUpperCase() as 'A' | 'B' | 'C';
    if (num >= 1 && num <= 20) {
      results.push({
        questionNum: num,
        optionKey: key,
        rawMatch: match[0].trim().replace(/^[,;/\s]+/, ''),
      });
    }
  }
  return results;
}

/**
 * Improvement 1: REPLY LOOP (v1 -> v2 + Diff)
 *
 * Pastes the client's reply back into UnFOG:
 * 1. Masks PII in the client reply locally in browser.
 * 2. Matches both compact A/B/C option replies (against current Collapse Questions)
 *    AND free-text English/Hinglish answers via the deterministic scanner & extractor.
 * 3. Moves matched MISSING / UNCLEAR items -> CONFIRMED with the exact verified
 *    client reply snippet as the quote!
 * 4. Recomputes the Go/Hold gate, Brief v(N+1), and a structured v1->v2 Diff.
 */
export function applyClientReply(
  review: BriefReview,
  rawReplyText: string
): { updatedReview: BriefReview; diff: ReplyDiff } {
  const replyScan = scanRequest(rawReplyText, review.piiMaskEnabled);
  const activeReply = replyScan.maskedText;
  const nextVersion = review.version + 1;
  const previousGate = review.gate;

  const updatedItems: VerifiedReviewItem[] = review.items.map((item) => ({ ...item }));
  const resolved: ReplyDiffEntry[] = [];
  const newlyConfirmed: VerifiedReviewItem[] = [];
  const resolvedItemIds = new Set<string>();

  // Step A: Collapse via structured A/B/C option selections (e.g., "1A, 2B")
  const optionSelections = parseOptionSelections(activeReply);
  for (const sel of optionSelections) {
    const question = review.questions.find((q) => q.number === sel.questionNum);
    if (!question) continue;
    const chosenOpt = question.options.find((o) => o.key === sel.optionKey);
    if (!chosenOpt) continue;

    // Resolve the question's target item AND any sibling UNCLEAR/MISSING items in the same category/slot
    for (const item of updatedItems) {
      const matchesTarget =
        item.id === question.itemId ||
        (question.slotId && item.slotId === question.slotId) ||
        (item.category === question.category && (item.label === 'MISSING' || item.label === 'UNCLEAR'));

      if (matchesTarget && (item.label === 'MISSING' || item.label === 'UNCLEAR') && !resolvedItemIds.has(item.id)) {
        const span = findExactReceiptSpan(sel.rawMatch, activeReply);
        const replyQuote = span
          ? activeReply.slice(span.start, span.end)
          : sel.rawMatch;

        const prevLabel = item.label;
        item.label = 'CONFIRMED';
        item.summary = `${chosenOpt.label} (collapsed via client reply "${replyQuote}").`;
        item.blocking = false;
        item.source = 'reply';
        item.verified = true;
        item.demoted = false;
        item.fromReply = true;
        item.replyQuote = replyQuote;
        item.originVersion = nextVersion;

        resolvedItemIds.add(item.id);
        resolved.push({
          itemId: item.id,
          title: item.title,
          category: item.category,
          previousLabel: prevLabel,
          newLabel: 'CONFIRMED',
          replyQuote,
          matchedQuestion: `Q${question.number} -> Option ${sel.optionKey}`,
        });
      }
    }
  }

  // Step B: Collapse via natural-language / Hinglish extracted facts from reply text
  const replyRawItems = extractWithRules(activeReply, replyScan, review.pack).filter(
    (r) => r.label === 'CONFIRMED' && r.quote
  );

  for (const extracted of replyRawItems) {
    const span = findExactReceiptSpan(extracted.quote, activeReply);
    if (!span) continue; // Strict NO RECEIPT, NO FACT even on replies!
    const verifiedQuote = activeReply.slice(span.start, span.end);

    // Find open MISSING or UNCLEAR items in the same slot or category
    const matchingOpen = updatedItems.filter(
      (i) =>
        (i.label === 'MISSING' || i.label === 'UNCLEAR') &&
        !resolvedItemIds.has(i.id) &&
        ((extracted.slotId && i.slotId === extracted.slotId) ||
          i.category === extracted.category)
    );

    if (matchingOpen.length > 0) {
      for (const target of matchingOpen) {
        const prevLabel = target.label;
        target.label = 'CONFIRMED';
        target.summary = extracted.summary;
        target.blocking = false;
        target.source = 'reply';
        target.verified = true;
        target.demoted = false;
        target.fromReply = true;
        target.replyQuote = verifiedQuote;
        target.originVersion = nextVersion;

        resolvedItemIds.add(target.id);
        resolved.push({
          itemId: target.id,
          title: target.title,
          category: target.category,
          previousLabel: prevLabel,
          newLabel: 'CONFIRMED',
          replyQuote: verifiedQuote,
        });
      }
    } else {
      // Check if it's a genuinely new confirmed detail not already present
      const duplicate = updatedItems.some(
        (i) =>
          i.label === 'CONFIRMED' &&
          i.category === extracted.category &&
          (i.replyQuote?.toLowerCase() === verifiedQuote.toLowerCase() ||
            i.quote?.toLowerCase() === verifiedQuote.toLowerCase())
      );
      if (!duplicate) {
        const newItem: VerifiedReviewItem = {
          id: `reply-v${nextVersion}-${newlyConfirmed.length + 1}`,
          label: 'CONFIRMED',
          category: extracted.category,
          slotId: extracted.slotId,
          title: extracted.title,
          summary: extracted.summary,
          quote: null,
          receiptSpan: null,
          vagueTerm: null,
          blocking: false,
          source: 'reply',
          verified: true,
          demoted: false,
          originVersion: nextVersion,
          fromReply: true,
          replyQuote: verifiedQuote,
        };
        updatedItems.push(newItem);
        newlyConfirmed.push(newItem);
      }
    }
  }

  // Step C: Also check explicit short natural replies for style/signoff/copy keywords
  const quickFallbackResolvers: {
    category: VerifiedReviewItem['category'];
    regex: RegExp;
    summaryPrefix: string;
  }[] = [
    {
      category: 'design',
      regex: /\b(?:minimal(?:\s+clean)?|clean\s+(?:and\s+)?minimal|bold\s+and\s+colourful|warm\s+photo|apple\s+style|classic\s+look|reference\s+link|no\s+brand\s+kit)\b/i,
      summaryPrefix: 'Visual style confirmed by client',
    },
    {
      category: 'responsibilities',
      regex: /\b(?:only\s+me|i\s+(?:will\s+)?(?:sign\s*off|approve)|my\s+co-?founder\s+approves|i['’]?m\s+the\s+only\s+decision\s+maker)\b/i,
      summaryPrefix: 'Sign-off owner confirmed',
    },
    {
      category: 'content',
      regex: /\b(?:i\s+will\s+send\s+(?:all\s+)?(?:text|copy|menu)|main\s+text\s+bhej\s+dunga|content\s+ready\s+hai|you\s+draft\s+the\s+copy)\b/i,
      summaryPrefix: 'Content ownership confirmed',
    },
  ];

  for (const qr of quickFallbackResolvers) {
    const m = qr.regex.exec(activeReply);
    if (!m) continue;
    const verifiedQuote = m[0].trim();
    const openItems = updatedItems.filter(
      (i) =>
        (i.label === 'MISSING' || i.label === 'UNCLEAR') &&
        !resolvedItemIds.has(i.id) &&
        i.category === qr.category
    );
    for (const target of openItems) {
      const prevLabel = target.label;
      target.label = 'CONFIRMED';
      target.summary = `${qr.summaryPrefix}: "${verifiedQuote}".`;
      target.blocking = false;
      target.source = 'reply';
      target.verified = true;
      target.demoted = false;
      target.fromReply = true;
      target.replyQuote = verifiedQuote;
      target.originVersion = nextVersion;

      resolvedItemIds.add(target.id);
      resolved.push({
        itemId: target.id,
        title: target.title,
        category: target.category,
        previousLabel: prevLabel,
        newLabel: 'CONFIRMED',
        replyQuote: verifiedQuote,
      });
    }
  }

  const newGate = computeGoHoldGate(updatedItems);
  const updatedBrief = compileBrief(review.title, nextVersion, updatedItems, newGate);
  const updatedQuestions = buildCollapseQuestions(updatedItems, review.pack);

  const diff: ReplyDiff = {
    fromVersion: review.version,
    toVersion: nextVersion,
    replyText: rawReplyText.trim(),
    maskedReplyText: activeReply,
    resolved,
    newlyConfirmed,
    stillBlockingCount: newGate.blockingCount,
    previousGate,
    newGate,
    appliedAt: new Date().toISOString(),
  };

  const updatedReview: BriefReview = {
    ...review,
    version: nextVersion,
    updatedAt: new Date().toISOString(),
    items: updatedItems,
    gate: newGate,
    brief: updatedBrief,
    questions: updatedQuestions,
    replyHistory: [diff, ...review.replyHistory],
  };

  return { updatedReview, diff };
}
