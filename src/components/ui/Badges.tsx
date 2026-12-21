import type { ItemSource, ReviewLabel } from '@/engine/types';

export function LabelBadge({ label, className = '' }: { label: ReviewLabel; className?: string }) {
  const styles: Record<ReviewLabel, string> = {
    CONFIRMED: 'bg-[#20E879] text-[#0B0B0B]',
    UNCLEAR: 'bg-[#FFD900] text-[#0B0B0B]',
    MISSING: 'bg-[#F04F8D] text-[#0B0B0B]',
  };
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 border border-[#0B0B0B] ${styles[label]} ${className}`}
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
      ? 'text-sm sm:text-base px-4 py-1.5'
      : size === 'sm'
        ? 'text-[11px] px-2.5 py-1'
        : 'text-xs px-3 py-1';

  return (
    <span
      className={`inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider border-2 border-[#0B0B0B] ${
        isGo ? 'bg-[#20E879] text-[#0B0B0B]' : 'bg-[#F04F8D] text-[#0B0B0B]'
      } ${sizing}`}
    >
      <span
        className={`w-2.5 h-2.5 rounded-full border-[1.5px] border-[#0B0B0B] ${
          isGo ? 'bg-[#0B0B0B]' : 'bg-[#FFD900]'
        }`}
        aria-hidden="true"
      />
      {isGo ? 'GATE: GO' : `GATE: HOLD (${blockingCount} BLOCKING)`}
    </span>
  );
}

export function SourceBadge({ source }: { source: ItemSource }) {
  const map: Record<ItemSource, { text: string; cls: string }> = {
    rule: { text: 'SRC: RULE', cls: 'bg-[#171717] text-[#F5EBDD] border-[#333333]' },
    ai: { text: 'SRC: AI', cls: 'bg-[#FFD900]/15 text-[#FFD900] border-[#FFD900]/60' },
    user: { text: 'SRC: EDITED', cls: 'bg-[#FFFFFF]/15 text-[#FFFFFF] border-[#FFFFFF]/50' },
    reply: { text: 'SRC: REPLY', cls: 'bg-[#20E879]/15 text-[#20E879] border-[#20E879]/60' },
  };
  const info = map[source];
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 border ${info.cls}`}
    >
      {info.text}
    </span>
  );
}
