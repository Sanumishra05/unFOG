import type { ItemSource, ReviewLabel } from '@/engine/types';

export function LabelBadge({ label, className = '' }: { label: ReviewLabel; className?: string }) {
  const styles: Record<ReviewLabel, string> = {
    CONFIRMED: 'bg-[#807245] text-[#F5F7F2]',
    UNCLEAR: 'bg-[#AF8D84] text-[#1C1B16]',
    MISSING: 'bg-[#F6C8CC] text-[#1C1B16]',
  };
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 border-2 border-[#1C1B16] ${styles[label]} ${className}`}
    >
      {label}
    </span>
  );
}

export function GateBadge({
  status,
  blockingCount,
  size = 'md',
}: {
  status: 'GO' | 'HOLD';
  blockingCount: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const isGo = status === 'GO';
  const sizing =
    size === 'lg'
      ? 'text-base sm:text-lg px-4 py-1.5'
      : size === 'sm'
        ? 'text-[11px] px-2 py-0.5'
        : 'text-xs px-3 py-1';

  return (
    <span
      className={`inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider border-2 border-[#1C1B16] ${
        isGo ? 'bg-[#807245] text-[#F5F7F2]' : 'bg-[#F6C8CC] text-[#1C1B16]'
      } ${sizing}`}
    >
      <span
        className={`w-2.5 h-2.5 rounded-full border border-[#1C1B16] ${
          isGo ? 'bg-[#E0E5DA]' : 'bg-[#807245]'
        }`}
        aria-hidden="true"
      />
      {isGo ? 'GATE: GO' : `GATE: HOLD (${blockingCount} BLOCKING)`}
    </span>
  );
}

export function SourceBadge({ source }: { source: ItemSource }) {
  const map: Record<ItemSource, { text: string; cls: string }> = {
    rule: { text: 'SRC: RULE', cls: 'bg-[#E0E5DA] text-[#1C1B16]' },
    ai: { text: 'SRC: AI', cls: 'bg-[#AF8D84]/40 text-[#1C1B16]' },
    user: { text: 'SRC: EDITED', cls: 'bg-[#F6C8CC]/70 text-[#1C1B16]' },
    reply: { text: 'SRC: REPLY', cls: 'bg-[#807245]/25 text-[#1C1B16]' },
  };
  const info = map[source];
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 border border-[#1C1B16] ${info.cls}`}
    >
      {info.text}
    </span>
  );
}
