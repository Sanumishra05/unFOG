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

export function MarqueeTape({ items = DEFAULT_ITEMS, tone = 'pink' }: MarqueeTapeProps) {
  const bg =
    tone === 'black'
      ? 'bg-[#1C1B16] text-[#F6C8CC] border-y-[3px] border-[#1C1B16]'
      : tone === 'yellow'
        ? 'bg-[#807245] text-[#F5F7F2] border-y-[3px] border-[#1C1B16]'
        : 'bg-[#F6C8CC] text-[#1C1B16] border-y-[3px] border-[#1C1B16]';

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
