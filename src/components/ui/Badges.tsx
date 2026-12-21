import type { ItemSource, ReviewLabel } from '@/engine/types';

export function LabelBadge({ label, className = '' }: { label: ReviewLabel; className?: string }) {
  const styles: Record<ReviewLabel, string> = {
    CONFIRMED: 'bg-[#4ADE80] text-[#09090B]',
    UNCLEAR: 'bg-[#FACC15] text-[#09090B]',
    MISSING: 'bg-[#FB7185] text-[#09090B]',
  };
  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 border border-[#09090B] rounded-[2px] ${styles[label]} ${className}`}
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
      className={`inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider border-2 border-[#09090B] rounded-[3px] ${
        isGo ? 'bg-[#4ADE80] text-[#09090B]' : 'bg-[#FB7185] text-[#09090B]'
      } ${sizing}`}
    >
      <span
        className={`w-2.5 h-2.5 rounded-full border-[1.5px] border-[#09090B] ${
          isGo ? 'bg-[#09090B]' : 'bg-[#FACC15]'
        }`}
        aria-hidden="true"
      />
      {isGo ? 'GATE: GO' : `GATE: HOLD (${blockingCount} BLOCKING)`}
    </span>
  );
}

export function SourceBadge({ source }: { source: ItemSource }) {
  const map: Record<ItemSource, { text: string; cls: string }> = {
    rule: { text: 'SRC: RULE', cls: 'bg-[#27272E] text-[#E4E4E7] border-[#3F3F46]' },
    ai: { text: 'SRC: AI', cls: 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/50' },
    user: { text: 'SRC: EDITED', cls: 'bg-[#F5F5F0]/15 text-[#F5F5F0] border-[#F5F5F0]/40' },
    reply: { text: 'SRC: REPLY', cls: 'bg-[#4ADE80]/15 text-[#4ADE80] border-[#4ADE80]/50' },
  };
  const info = map[source];
  return (
    <span
      className={`inline-flex items-center font-mono text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 border rounded-[2px] ${info.cls}`}
    >
      {info.text}
    </span>
  );
}
