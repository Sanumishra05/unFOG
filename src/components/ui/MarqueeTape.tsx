interface MarqueeTapeProps {
  items?: string[];
  tone?: 'yellow' | 'black' | 'pink';
}

const DEFAULT_ITEMS = [
  'NO RECEIPT, NO FACT',
  'FOGGY REQUEST IN, CLEAR BRIEF OUT',
  '0 UNSUPPORTED CONFIRMED ITEMS',
  'ENGLISH + HINGLISH LEXICON',
  'PII MASKED IN BROWSER',
  'TEAM BRAKET // <MESSY REQUEST | CLEAR BRIEF>',
  'REPLY LOOP V1 → V2 + DIFF',
  'ONE-TAP A/B/C QUESTION PACK',
];

export function MarqueeTape({ items = DEFAULT_ITEMS, tone = 'yellow' }: MarqueeTapeProps) {
  const bg =
    tone === 'black'
      ? 'bg-[#111113] text-[#FFE14D] border-y-[3px] border-[#111111]'
      : tone === 'pink'
        ? 'bg-[#FF7EB6] text-[#111111] border-y-[3px] border-[#111111]'
        : 'bg-[#FFE14D] text-[#111111] border-y-[3px] border-[#111111]';

  const repeated = [...items, ...items];

  return (
    <div className={`w-full overflow-hidden py-2.5 select-none ${bg}`} aria-hidden="true">
      <div className="animate-unfog-marquee font-mono text-xs sm:text-sm font-bold uppercase tracking-widest">
        {repeated.map((text, idx) => (
          <span key={`${text}-${idx}`} className="inline-flex items-center gap-5 px-5 whitespace-nowrap">
            <span>{text}</span>
            <span className="inline-block w-2.5 h-2.5 bg-current rotate-45" />
          </span>
        ))}
      </div>
    </div>
  );
}
