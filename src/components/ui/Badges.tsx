import type { ItemSource, ReviewLabel } from '@/engine/types';

export function LabelBadge({ label, className = '' }: { label: ReviewLabel; className?: string }) {
  const styles: Record<ReviewLabel, string> = {
    CONFIRMED: 'bg-[#5CE67D] text-[#111111]',
    UNCLEAR: 'bg-[#FFE14D] text-[#111111]',
    MISSING: 'bg-[#FF7EB6] text-[#111111]',
  };
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 border-2 border-[#111111] ${styles[label]} ${className}`}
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
      className={`inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider border-2 border-[#111111] ${
        isGo ? 'bg-[#5CE67D] text-[#111111]' : 'bg-[#FF5C5C] text-white'
      } ${sizing}`}
    >
      <span
        className={`w-2.5 h-2.5 rounded-full border border-[#111111] ${
          isGo ? 'bg-[#111111]' : 'bg-[#FFE14D]'
        }`}
        aria-hidden="true"
      />
      {isGo ? 'GATE: GO' : `GATE: HOLD (${blockingCount} BLOCKING)`}
    </span>
  );
}

export function SourceBadge({ source }: { source: ItemSource }) {
  const map: Record<ItemSource, { text: string; cls: string }> = {
    rule: { text: 'SRC: RULE', cls: 'bg-[#E5F2FF] text-[#111111]' },
    ai: { text: 'SRC: AI', cls: 'bg-[#EFE6FF] text-[#111111]' },
    user: { text: 'SRC: EDITED', cls: 'bg-[#FFF5CC] text-[#111111]' },
    reply: { text: 'SRC: REPLY', cls: 'bg-[#DCFCE7] text-[#111111]' },
  };
  const info = map[source];
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 border border-[#111111] ${info.cls}`}
    >
      {info.text}
    </span>
  );
}
