import { useMemo, useState } from 'react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import type { BriefReview, VerifiedReviewItem } from '@/engine/types';
import { TerminalWindow } from '@/components/ui/TerminalWindow';

interface HighlightedRequestProps {
  review: BriefReview;
  activeItemId: string | null;
  onSelectItem: (itemId: string) => void;
}

interface TextSegment {
  text: string;
  start: number;
  end: number;
  kind: 'plain' | 'CONFIRMED' | 'UNCLEAR' | 'PII';
  itemId?: string;
  label?: string;
}

export function HighlightedRequest({
  review,
  activeItemId,
  onSelectItem,
}: HighlightedRequestProps) {
  const [showOriginalUnmasked, setShowOriginalUnmasked] = useState(false);

  const sourceText = showOriginalUnmasked ? review.scan.originalText : review.scan.maskedText;

  const segments = useMemo<TextSegment[]>(() => {
    if (showOriginalUnmasked) {
      return [{ text: sourceText, start: 0, end: sourceText.length, kind: 'plain' }];
    }

    type Mark = {
      start: number;
      end: number;
      kind: 'CONFIRMED' | 'UNCLEAR' | 'PII';
      itemId?: string;
      label?: string;
      priority: number;
    };

    const marks: Mark[] = [];

    for (const r of review.scan.redactions) {
      let idx = sourceText.indexOf(r.placeholder);
      while (idx !== -1) {
        marks.push({
          start: idx,
          end: idx + r.placeholder.length,
          kind: 'PII',
          label: `Masked ${r.type.toUpperCase()}`,
          priority: 3,
        });
        idx = sourceText.indexOf(r.placeholder, idx + r.placeholder.length);
      }
    }

    for (const item of review.items) {
      if ((item.label === 'CONFIRMED' || item.label === 'UNCLEAR') && item.receiptSpan) {
        marks.push({
          start: item.receiptSpan.start,
          end: item.receiptSpan.end,
          kind: item.label,
          itemId: item.id,
          label: item.title,
          priority: item.id === activeItemId ? 4 : item.label === 'UNCLEAR' ? 2 : 1,
        });
      }
    }

    marks.sort((a, b) => a.start - b.start || b.priority - a.priority || b.end - a.end);

    const cleanMarks: Mark[] = [];
    let lastEnd = 0;
    for (const m of marks) {
      if (m.start >= lastEnd && m.end <= sourceText.length && m.end > m.start) {
        cleanMarks.push(m);
        lastEnd = m.end;
      }
    }

    const result: TextSegment[] = [];
    let cursor = 0;
    for (const m of cleanMarks) {
      if (m.start > cursor) {
        result.push({
          text: sourceText.slice(cursor, m.start),
          start: cursor,
          end: m.start,
          kind: 'plain',
        });
      }
      result.push({
        text: sourceText.slice(m.start, m.end),
        start: m.start,
        end: m.end,
        kind: m.kind,
        itemId: m.itemId,
        label: m.label,
      });
      cursor = m.end;
    }
    if (cursor < sourceText.length) {
      result.push({
        text: sourceText.slice(cursor),
        start: cursor,
        end: sourceText.length,
        kind: 'plain',
      });
    }
    return result;
  }, [review, sourceText, showOriginalUnmasked, activeItemId]);

  const activeItem: VerifiedReviewItem | undefined = review.items.find(
    (i) => i.id === activeItemId
  );

  return (
    <div className="space-y-4">
      <TerminalWindow
        title="~/original_request.txt"
        tone="white"
        rightSlot={
          review.scan.redactions.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowOriginalUnmasked((p) => !p)}
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#FACC15] text-[#09090B] rounded-[2px] cursor-pointer"
            >
              {showOriginalUnmasked ? (
                <>
                  <EyeOff className="w-3 h-3" /> Show Masked
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" /> Peek Raw PII
                </>
              )}
            </button>
          ) : null
        }
        bodyClassName="p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#4ADE80] text-[#09090B] rounded-[2px] font-bold">
            CONFIRMED RECEIPT
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#FACC15] text-[#09090B] rounded-[2px] font-bold">
            UNCLEAR / FOGGY
          </span>
          {review.scan.redactions.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#FB7185] text-[#09090B] rounded-[2px] font-bold">
              PII MASKED ({review.scan.redactions.length})
            </span>
          ) : null}
        </div>

        <div className="p-4 bg-[#0D0D0F] border border-[#2E2E36] rounded-[3px] font-mono text-sm leading-8 text-[#F5F5F0] whitespace-pre-wrap break-words">
          {segments.map((seg, i) => {
            if (seg.kind === 'plain') {
              return <span key={`${seg.start}-${i}`}>{seg.text}</span>;
            }
            if (seg.kind === 'PII') {
              return (
                <span
                  key={`${seg.start}-${i}`}
                  title={seg.label}
                  className="inline-block px-1.5 py-0 mx-0.5 bg-[#FB7185] text-[#09090B] font-bold rounded-[2px] text-xs align-baseline"
                >
                  {seg.text}
                </span>
              );
            }

            const isActive = seg.itemId === activeItemId;
            const bg =
              seg.kind === 'CONFIRMED'
                ? 'bg-[#4ADE80] text-[#09090B]'
                : 'bg-[#FACC15] text-[#09090B]';

            return (
              <button
                key={`${seg.start}-${i}`}
                type="button"
                onClick={() => seg.itemId && onSelectItem(seg.itemId)}
                title={`${seg.kind}: ${seg.label} (click to inspect card)`}
                className={`inline px-1.5 py-0.5 mx-0.5 rounded-[2px] font-bold cursor-pointer text-left transition-all ${bg} ${
                  isActive ? 'ring-2 ring-white shadow-[2px_2px_0_#000000]' : 'hover:opacity-90'
                }`}
              >
                {seg.text}
              </button>
            );
          })}
        </div>

        {activeItem && activeItem.quote ? (
          <div className="p-3 bg-[#0D0D0F] text-[#F5F5F0] border border-[#FACC15] rounded-[3px] font-mono text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[#FACC15] font-bold">SELECTED RECEIPT:</span>{' '}
              <span>&ldquo;{activeItem.quote}&rdquo;</span>
            </div>
            {activeItem.receiptSpan ? (
              <span className="text-[#09090B] bg-[#4ADE80] px-1.5 py-0.5 rounded-[2px] font-bold">
                chars {activeItem.receiptSpan.start}–{activeItem.receiptSpan.end}
              </span>
            ) : null}
          </div>
        ) : (
          <p className="font-mono text-[11px] text-[#A1A1AA]">
            Tip: Click any highlighted phrase above to jump directly to its verified finding card.
          </p>
        )}
      </TerminalWindow>

      <TerminalWindow title="~/2_scan_signals.log" tone="cream" shadow="sm" bodyClassName="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="bg-[#0D0D0F] border border-[#2E2E36] rounded-[3px] p-2.5">
            <div className="text-[10px] text-[#A1A1AA] uppercase">Language Detected</div>
            <div className="font-bold text-[#F5F5F0] mt-0.5">
              {review.scan.hasHinglish ? 'English + Hinglish' : 'English'}
            </div>
          </div>
          <div className="bg-[#0D0D0F] border border-[#2E2E36] rounded-[3px] p-2.5">
            <div className="text-[10px] text-[#A1A1AA] uppercase">Vague Words Found</div>
            <div className="font-bold text-[#FACC15] mt-0.5">
              {review.scan.vagueMatches.length} flagged
            </div>
          </div>
        </div>

        {review.scan.redactions.length > 0 ? (
          <div className="bg-[#0D0D0F] border border-[#2E2E36] rounded-[3px] p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#FB7185]">
              <ShieldAlert className="w-3.5 h-3.5" />
              PII Masked Locally (Never Sent to Server)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {review.scan.redactions.map((r) => (
                <span
                  key={r.id}
                  className="font-mono text-[11px] bg-[#FB7185]/20 text-[#FB7185] border border-[#FB7185]/50 rounded-[2px] px-2 py-0.5 font-semibold"
                >
                  {r.placeholder} ({r.type})
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {review.scan.hinglishTokens.length > 0 ? (
          <div className="bg-[#0D0D0F] border border-[#2E2E36] rounded-[3px] p-3 space-y-1.5">
            <div className="font-mono text-[11px] font-bold uppercase text-[#4ADE80]">
              Hinglish Signals Recognized
            </div>
            <div className="flex flex-wrap gap-1.5">
              {review.scan.hinglishTokens.map((tok) => (
                <span
                  key={tok}
                  className="font-mono text-[11px] bg-[#4ADE80]/15 text-[#4ADE80] border border-[#4ADE80]/40 rounded-[2px] px-2 py-0.5"
                >
                  {tok}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </TerminalWindow>
    </div>
  );
}
