import { describe, expect, it } from 'vitest';
import { BENCHMARK_CORPUS_30 } from './benchmarkCorpus';
import { exportBriefAsMarkdown, formatQuestionPack } from './compiler';
import { buildHallucinationTestCandidates, reviewBriefDeterministic } from './pipeline';
import { applyClientReply } from './replyLoop';
import { SAMPLE_PRESETS } from './samples';
import { maskPiiInBrowser } from './scanner';
import { findExactReceiptSpan } from './verifier';

describe('UnFOG Core Invariants — NO RECEIPT, NO FACT', () => {
  it('verifies all 30 benchmark requests with 0 unsupported Confirmed items', () => {
    let unsupportedConfirmed = 0;

    for (const tc of BENCHMARK_CORPUS_30) {
      const review = reviewBriefDeterministic(tc.input, {
        pack: tc.pack,
        piiMaskEnabled: true,
        extraCandidates: tc.injectedHallucinations,
      });

      // Core invariant: EVERY CONFIRMED item MUST have a verbatim quote found in maskedText!
      for (const item of review.items) {
        if (item.label === 'CONFIRMED') {
          const span = findExactReceiptSpan(item.quote, review.scan.maskedText);
          if (!span) {
            unsupportedConfirmed += 1;
          }
          expect(span, `[${tc.id}] Confirmed item "${item.title}" lacked receipt`).not.toBeNull();
        }
      }

      // Check expected Go/Hold gate
      expect(review.gate.status, `[${tc.id}] Gate mismatch`).toBe(tc.expectedGate);

      if (tc.expectHinglish) {
        expect(review.scan.hasHinglish, `[${tc.id}] Expected Hinglish detection`).toBe(true);
      }
      if (tc.expectPiiCount !== undefined) {
        expect(review.scan.redactions.length, `[${tc.id}] PII count mismatch`).toBe(
          tc.expectPiiCount
        );
      }
      if (tc.expectMinConfirmed !== undefined) {
        const confirmed = review.items.filter((i) => i.label === 'CONFIRMED').length;
        expect(confirmed, `[${tc.id}] Confirmed count too low`).toBeGreaterThanOrEqual(
          tc.expectMinConfirmed
        );
      }
      if (tc.expectMinUnclear !== undefined) {
        const unclear = review.items.filter((i) => i.label === 'UNCLEAR').length;
        expect(unclear, `[${tc.id}] Unclear count too low`).toBeGreaterThanOrEqual(
          tc.expectMinUnclear
        );
      }

      // Ensure injected hallucinations were ALL demoted (never left CONFIRMED)
      if (tc.injectedHallucinations) {
        for (const fake of tc.injectedHallucinations) {
          const matched = review.items.find((i) => i.id === fake.id);
          if (matched) {
            expect(matched.label, `[${tc.id}] Hallucination ${fake.id} stayed CONFIRMED!`).not.toBe(
              'CONFIRMED'
            );
            expect(matched.demoted).toBe(true);
          }
        }
      }
    }

    expect(unsupportedConfirmed).toBe(0);
  });

  it('demotes hallucinated LLM claims via Receipt Verifier live guard', () => {
    const bakery = SAMPLE_PRESETS[0];
    const review = reviewBriefDeterministic(bakery.text, {
      extraCandidates: buildHallucinationTestCandidates(),
    });

    const demotedAudit = review.auditLog.filter((a) => a.demoted);
    expect(demotedAudit.length).toBeGreaterThanOrEqual(2);
    expect(review.items.some((i) => i.id === 'ai-hallucination-1' && i.label === 'MISSING')).toBe(
      true
    );
    expect(review.items.some((i) => i.id === 'ai-hallucination-2' && i.label === 'MISSING')).toBe(
      true
    );
  });

  it('masks emails, Indian/international phone numbers, and UPI IDs in browser', () => {
    const raw =
      'Call +91 98765 43210 or (415) 555-0199, email sanu@example.com, UPI sanu@okaxis for quote.';
    const { maskedText, redactions } = maskPiiInBrowser(raw);

    expect(redactions.length).toBe(4);
    expect(maskedText).not.toContain('98765');
    expect(maskedText).not.toContain('sanu@example.com');
    expect(maskedText).not.toContain('sanu@okaxis');
    expect(maskedText).toContain('[PHONE_1]');
    expect(maskedText).toContain('[EMAIL_1]');
    expect(maskedText).toContain('[UPI_1]');
  });

  it('executes Reply Loop (v1 -> v2 + Diff) and flips Bakery request from HOLD to GO', () => {
    const bakery = SAMPLE_PRESETS[0];
    const v1 = reviewBriefDeterministic(bakery.text);
    expect(v1.gate.status).toBe('HOLD');
    expect(v1.gate.blockingCount).toBeGreaterThan(0);

    const { updatedReview: v2, diff } = applyClientReply(v1, bakery.sampleReply);
    expect(v2.version).toBe(2);
    expect(diff.fromVersion).toBe(1);
    expect(diff.toVersion).toBe(2);
    expect(diff.resolved.length).toBeGreaterThanOrEqual(4);
    expect(v2.gate.status).toBe('GO');
    expect(v2.gate.blockingCount).toBe(0);
  });

  it('exports compiled Markdown brief and WhatsApp/Email/Markdown Collapse Question Packs', () => {
    const hinglish = SAMPLE_PRESETS[1];
    const review = reviewBriefDeterministic(hinglish.text);
    const md = exportBriefAsMarkdown(review);
    expect(md).toContain('To be confirmed');
    expect(md).toContain('Readiness Gate');

    const wa = formatQuestionPack(review.questions, 'whatsapp', 'hinglish', review.title);
    expect(wa).toContain('A)');
    expect(wa).toContain('B)');
    expect(wa).toContain('C)');

    const email = formatQuestionPack(review.questions, 'email', 'en', review.title);
    expect(email).toContain('Subject:');
  });
});
