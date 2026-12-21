interface SectionHeaderProps {
  number: string;
  path: string;
  lead: string;
  accentWord: string;
  accentColor?: 'yellow' | 'blue' | 'pink' | 'green' | 'orange' | 'violet';
  className?: string;
}

const ACCENT_BG = {
  yellow: 'bg-[#FACC15] text-[#09090B]',
  blue: 'bg-[#FACC15] text-[#09090B]',
  pink: 'bg-[#FB7185] text-[#09090B]',
  green: 'bg-[#4ADE80] text-[#09090B]',
  orange: 'bg-[#FACC15] text-[#09090B]',
  violet: 'bg-[#FB7185] text-[#09090B]',
};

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
        className={`w-16 sm:w-20 shrink-0 border-2 border-[#09090B] rounded-[3px] brutal-shadow-sm flex items-center justify-center font-cinema italic font-black text-2xl sm:text-3xl ${ACCENT_BG[accentColor]}`}
        aria-hidden="true"
      >
        {number}
      </div>

      <div className="flex-1 border-2 border-[#2E2E36] rounded-[3px] brutal-shadow-sm bg-[#141418] overflow-hidden min-w-0">
        <div className="bg-[#0D0D0F] px-3 py-1.5 border-b border-[#27272E] flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#FB7185]" />
            <span className="w-2 h-2 rounded-full bg-[#FACC15]" />
            <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
          </div>
          <span className="font-mono text-[11px] text-[#A1A1AA] truncate">{path}</span>
        </div>
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-cinema italic font-black text-2xl sm:text-4xl tracking-tight uppercase text-[#FFFFFF] leading-tight">
            {lead}
          </h2>
          <span
            className={`inline-block font-cinema italic font-black uppercase text-2xl sm:text-4xl leading-none px-2.5 py-0.5 border border-[#09090B] -rotate-1 ${ACCENT_BG[accentColor]}`}
          >
            {accentWord}
          </span>
        </div>
      </div>
    </div>
  );
}
