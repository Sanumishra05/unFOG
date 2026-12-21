import { getDecisionChecklist, VAGUE_LEXICON } from './lexicon';
import {
  CATEGORY_META,
  type BriefReview,
  type BriefSection,
  type ChecklistItem,
  type CollapseQuestion,
  type CompiledBrief,
  type GoHoldGate,
  type ProjectPack,
  type ReviewCategory,
  type VerifiedReviewItem,
} from './types';

/**
 * Stage 4: COMPILE (Deterministic Templates — NO AI PROSE)
 * Assembles the Project Brief and Deliverables Checklist strictly from
 * verified items. Every unconfirmed gap explicitly prints "To be confirmed".
 */
export function compileBrief(
  title: string,
  version: number,
  items: VerifiedReviewItem[],
  gate: GoHoldGate
): CompiledBrief {
  const categories = (Object.keys(CATEGORY_META) as ReviewCategory[]).sort(
    (a, b) => CATEGORY_META[a].order - CATEGORY_META[b].order
  );

  const sections: BriefSection[] = [];

  for (const category of categories) {
    const catItems = items.filter((i) => i.category === category);
    if (catItems.length === 0) continue;

    const confirmed = catItems.filter((i) => i.label === 'CONFIRMED');
    const unclear = catItems.filter((i) => i.label === 'UNCLEAR');
    const missing = catItems.filter((i) => i.label === 'MISSING');

    const status =
      confirmed.length > 0 && missing.length === 0 && unclear.length === 0
        ? 'CONFIRMED'
        : unclear.length > 0
          ? 'UNCLEAR'
          : confirmed.length > 0
            ? 'UNCLEAR'
            : 'MISSING';

    const lines: BriefSection['lines'] = [];

    for (const item of confirmed) {
      lines.push({
        id: item.id,
        text: item.summary,
        quote: item.replyQuote || item.quote,
        label: 'CONFIRMED',
        source: item.source,
        fromReply: item.fromReply,
      });
    }

    for (const item of unclear) {
      lines.push({
        id: item.id,
        text: `${item.title} — To be confirmed (${item.summary})`,
        quote: item.quote,
        label: 'UNCLEAR',
        source: item.source,
      });
    }

    for (const item of missing) {
      lines.push({
        id: item.id,
        text: `${item.title}: To be confirmed`,
        quote: null,
        label: 'MISSING',
        source: item.source,
      });
    }

    sections.push({
      id: `section-${category}`,
      category,
      heading: CATEGORY_META[category].label,
      status,
      lines,
    });
  }

  // Build Deliverables Checklist from verified CONFIRMED items first, then open blockers
  const checklist: ChecklistItem[] = [];

  const confirmedDeliverables = items.filter(
    (i) => i.label === 'CONFIRMED' && ['deliverables', 'features', 'content', 'launch', 'constraints'].includes(i.category)
  );
  for (const item of confirmedDeliverables) {
    checklist.push({
      id: `chk-${item.id}`,
      label: 'CONFIRMED',
      category: item.category,
      text: `${item.title}: ${item.summary}`,
      quote: item.replyQuote || item.quote,
      checked: false,
      blocking: false,
    });
  }

  const openBlockers = items.filter(
    (i) => (i.label === 'MISSING' || i.label === 'UNCLEAR') && i.blocking
  );
  for (const item of openBlockers) {
    checklist.push({
      id: `chk-${item.id}`,
      label: item.label,
      category: item.category,
      text: `[To be confirmed] Resolve ${item.title}`,
      quote: item.quote,
      checked: false,
      blocking: true,
    });
  }

  return {
    title,
    version,
    generatedAt: new Date().toISOString(),
    gate,
    sections,
    checklist,
  };
}

/**
 * Generates prioritised Collapse Questions (blocking first!), each with A / B / C options.
 */
export function buildCollapseQuestions(
  items: VerifiedReviewItem[],
  pack: ProjectPack = 'website'
): CollapseQuestion[] {
  const checklist = getDecisionChecklist(pack);
  const candidates = items.filter((i) => i.label === 'UNCLEAR' || i.label === 'MISSING');

  // Sort: blocking first, then UNCLEAR before MISSING, then category order
  candidates.sort((a, b) => {
    if (a.blocking !== b.blocking) return a.blocking ? -1 : 1;
    if (a.label !== b.label) return a.label === 'UNCLEAR' ? -1 : 1;
    return CATEGORY_META[a.category].order - CATEGORY_META[b.category].order;
  });

  // Deduplicate questions if both an UNCLEAR vague word and a MISSING slot target the same category
  // Keep the more specific one (preferring UNCLEAR with quoted phrase, or slot if clearer)
  const seenCategorySlot = new Set<string>();
  const questions: CollapseQuestion[] = [];

  for (const item of candidates) {
    const dedupeKey = item.slotId ? `slot:${item.slotId}` : `cat:${item.category}`;
    if (seenCategorySlot.has(dedupeKey)) continue;
    // If an UNCLEAR timeline question ("ASAP") is already added, skip redundant generic timeline slot
    if (item.slotId && seenCategorySlot.has(`cat:${item.category}`)) continue;

    seenCategorySlot.add(dedupeKey);
    seenCategorySlot.add(`cat:${item.category}`);

    const lexMatch = item.vagueTerm
      ? VAGUE_LEXICON.find((v) => v.term === item.vagueTerm)
      : undefined;
    const slotMatch = item.slotId
      ? checklist.find((s) => s.slotId === item.slotId)
      : checklist.find((s) => s.category === item.category);

    const promptEn =
      lexMatch?.questionEn ??
      slotMatch?.questionEn ??
      `Could you clarify "${item.title}" so we lock it in before starting?`;
    const promptHinglish =
      lexMatch?.questionHinglish ??
      slotMatch?.questionHinglish ??
      `"${item.title}" ke baare mein thoda clear kar sakte hain?`;
    const options =
      lexMatch?.options ??
      slotMatch?.options ?? [
        { key: 'A', label: 'Keep it minimal / basic for v1' },
        { key: 'B', label: 'Include standard full setup' },
        { key: 'C', label: 'I will specify exact details in my reply' },
      ];

    questions.push({
      id: `q-${item.id}`,
      number: questions.length + 1,
      itemId: item.id,
      slotId: item.slotId,
      category: item.category,
      blocking: item.blocking,
      vagueTerm: item.vagueTerm,
      quote: item.quote,
      promptEn,
      promptHinglish,
      options,
      selected: true,
    });
  }

  return questions;
}

export type QuestionExportFormat = 'whatsapp' | 'email' | 'markdown';
export type QuestionTone = 'en' | 'hinglish';

export function formatQuestionPack(
  questions: CollapseQuestion[],
  format: QuestionExportFormat,
  tone: QuestionTone,
  projectTitle: string
): string {
  const active = questions.filter((q) => q.selected);
  if (active.length === 0) {
    return tone === 'hinglish'
      ? 'Sab details clear hain! Koi pending question nahi hai — hum build start kar sakte hain.'
      : 'All key decisions are confirmed! No blocking questions remain — ready to start.';
  }

  const lines: string[] = [];

  if (format === 'whatsapp') {
    if (tone === 'hinglish') {
      lines.push(`Hi! *${projectTitle}* start karne se pehle bas ${active.length} quick questions clear karne hain (bas *1A, 2B...* reply kar dijiye):`);
    } else {
      lines.push(`Hi! Before we start on *${projectTitle}*, could you confirm ${active.length} quick details? Just reply with option letters (e.g. *1A, 2B*):`);
    }
    lines.push('');
    for (const q of active) {
      const prompt = tone === 'hinglish' ? q.promptHinglish : q.promptEn;
      const tag = q.blocking ? ' [Needed to start]' : '';
      lines.push(`*${q.number}. ${prompt}*${tag}`);
      for (const opt of q.options) {
        lines.push(`   ${opt.key}) ${opt.label}`);
      }
      lines.push('');
    }
    lines.push(
      tone === 'hinglish'
        ? 'Ek hi message mein reply kar dijiye, phir main final brief + timeline share kar dunga!'
        : 'Reply in one message and I will send back the locked brief and timeline right away.'
    );
    return lines.join('\n').trim();
  }

  if (format === 'email') {
    lines.push(`Subject: Quick confirmation before starting — ${projectTitle}`);
    lines.push('');
    lines.push(
      tone === 'hinglish'
        ? `Hi,\n\nThanks for sharing the request for ${projectTitle}. Start karne se pehle bas yeh ${active.length} cheezein confirm kar dijiye (aap bas 1A, 2B format mein reply kar sakte hain):`
        : `Hi,\n\nThanks for sending over the details for ${projectTitle}. To make sure we build exactly what you expect, please confirm these ${active.length} quick points (you can just reply with letters like 1A, 2B):`
    );
    lines.push('');
    for (const q of active) {
      const prompt = tone === 'hinglish' ? q.promptHinglish : q.promptEn;
      lines.push(`${q.number}. ${prompt}${q.blocking ? ' (Required before start)' : ' (Optional)'}`);
      for (const opt of q.options) {
        lines.push(`   ${opt.key}. ${opt.label}`);
      }
      lines.push('');
    }
    lines.push('Once confirmed, I will share the updated brief and kick off.');
    lines.push('\nBest regards,');
    return lines.join('\n').trim();
  }

  // Markdown
  lines.push(`## Client Clarification Questions — ${projectTitle}`);
  lines.push('');
  lines.push('_Reply with option letters (e.g. `1A, 2B`) or a short note._');
  lines.push('');
  for (const q of active) {
    const prompt = tone === 'hinglish' ? q.promptHinglish : q.promptEn;
    lines.push(`### Q${q.number}. ${prompt} ${q.blocking ? '`BLOCKING`' : '`OPTIONAL`'}`);
    for (const opt of q.options) {
      lines.push(`- **${opt.key}:** ${opt.label}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

export function exportBriefAsMarkdown(review: BriefReview): string {
  const { brief, gate } = review;
  const lines: string[] = [];

  lines.push(`# ${brief.title} — Project Brief (v${brief.version})`);
  lines.push('');
  lines.push(`> **Readiness Gate:** \`${gate.status}\` — ${gate.reason}`);
  lines.push(`> **Summary:** ${gate.confirmedCount} Confirmed · ${gate.unclearCount} Unclear · ${gate.missingCount} Missing · ${gate.blockingCount} Blocking`);
  lines.push(`> **Generated by:** UnFOG (No Receipt, No Fact) · Engine: ${review.providerLabel}`);
  lines.push('');

  for (const section of brief.sections) {
    lines.push(`## ${section.heading} \`[${section.status}]\``);
    for (const line of section.lines) {
      const receipt = line.quote ? ` — _receipt: "${line.quote}"_` : '';
      const badge = line.fromReply ? ' `(reply v' + brief.version + ')`' : '';
      lines.push(`- **[${line.label}]** ${line.text}${receipt}${badge}`);
    }
    lines.push('');
  }

  lines.push('## Deliverables & Readiness Checklist');
  for (const chk of brief.checklist) {
    const box = chk.checked ? '[x]' : '[ ]';
    const receipt = chk.quote ? ` _(quote: "${chk.quote}")_` : '';
    lines.push(`- ${box} ${chk.text}${receipt}`);
  }
  lines.push('');
  lines.push('---');
  lines.push('_Original wording preserved. Every Confirmed item was verified verbatim against client text._');

  return lines.join('\n');
}
