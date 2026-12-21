interface SectionHeaderProps {
  number: string;
  path: string;
  lead: string;
  accentWord: string;
  accentColor?: 'yellow' | 'blue' | 'pink' | 'green' | 'orange' | 'violet';
  className?: string;
}

const ACCENT_BG = {
  yellow: 'bg-[#F6C8CC] text-[#1C1B16]',
  blue: 'bg-[#E0E5DA] text-[#1C1B16]',
  pink: 'bg-[#F6C8CC] text-[#1C1B16]',
  green: 'bg-[#807245] text-[#F5F7F2]',
  orange: 'bg-[#AF8D84] text-[#1C1B16]',
  violet: 'bg-[#AF8D84] text-[#1C1B16]',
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
        className={`w-16 sm:w-20 shrink-0 brutal-border brutal-shadow-sm flex items-center justify-center font-cinema font-black text-2xl sm:text-3xl ${ACCENT_BG[accentColor]}`}
        aria-hidden="true"
      >
        {number}
      </div>

      <div className="flex-1 brutal-border brutal-shadow-sm bg-[#F5F7F2] overflow-hidden min-w-0">
        <div className="bg-[#1C1B16] px-3 py-1.5 border-b-[2.5px] border-[#1C1B16] flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#F6C8CC]" />
            <span className="w-2 h-2 rounded-full bg-[#AF8D84]" />
            <span className="w-2 h-2 rounded-full bg-[#E0E5DA]" />
          </div>
          <span className="font-mono text-[11px] text-[#E0E5DA]/75 truncate">{path}</span>
        </div>
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-cinema font-black text-2xl sm:text-4xl tracking-tight uppercase text-[#1C1B16] leading-tight">
            {lead}
          </h2>
          <span
            className={`inline-block font-editorial italic font-normal text-2xl sm:text-4xl leading-none px-2.5 py-0.5 brutal-border ${ACCENT_BG[accentColor]}`}
          >
            {accentWord}
          </span>
        </div>
      </div>
    </div>
  );
}
