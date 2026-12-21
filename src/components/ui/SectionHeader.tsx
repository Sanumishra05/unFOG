interface SectionHeaderProps {
  number: string;
  path: string;
  lead: string;
  accentWord: string;
  accentColor?: 'yellow' | 'blue' | 'pink' | 'green' | 'orange' | 'violet';
  className?: string;
}

const ACCENT_BG = {
  yellow: 'bg-[#FFE14D]',
  blue: 'bg-[#67B7FF]',
  pink: 'bg-[#FF7EB6]',
  green: 'bg-[#5CE67D]',
  orange: 'bg-[#FF9F43]',
  violet: 'bg-[#B892FF]',
};

/**
 * Signature PPT-inspired section header:
 * Square numbered block on the left + terminal-topped editorial banner with boxed italic serif word.
 */
export function SectionHeader({
  number,
  path,
  lead,
  accentWord,
  accentColor = 'yellow',
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={`flex items-stretch gap-3 sm:gap-4 ${className}`}>
      <div
        className={`w-16 sm:w-20 shrink-0 brutal-border brutal-shadow-sm flex items-center justify-center font-display font-bold text-2xl sm:text-3xl text-[#111111] ${ACCENT_BG[accentColor]}`}
        aria-hidden="true"
      >
        {number}
      </div>

      <div className="flex-1 brutal-border brutal-shadow-sm bg-white overflow-hidden min-w-0">
        <div className="bg-[#18181B] px-3 py-1.5 border-b-[2.5px] border-[#111111] flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#FF5F56]" />
            <span className="w-2 h-2 rounded-full bg-[#FFE14D]" />
            <span className="w-2 h-2 rounded-full bg-[#5CE67D]" />
          </div>
          <span className="font-mono text-[11px] text-[#A1A1AA] truncate">{path}</span>
        </div>
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-display font-bold text-xl sm:text-3xl tracking-tight uppercase text-[#111111] leading-tight">
            {lead}
          </h2>
          <span
            className={`inline-block font-editorial italic font-normal text-2xl sm:text-4xl leading-none px-2.5 py-0.5 brutal-border text-[#111111] ${ACCENT_BG[accentColor]}`}
          >
            {accentWord}
          </span>
        </div>
      </div>
    </div>
  );
}
