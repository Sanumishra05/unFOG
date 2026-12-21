import type { ReactNode } from 'react';

export type WindowTone =
  | 'white'
  | 'cream'
  | 'terminal'
  | 'yellow'
  | 'pink'
  | 'blue'
  | 'green'
  | 'orange'
  | 'violet';

interface TerminalWindowProps {
  title: string;
  tone?: WindowTone;
  rightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  shadow?: 'sm' | 'md' | 'lg';
}

// All tones strictly mapped onto the 4-color editorial palette (#E0E5DA, #807245, #AF8D84, #F6C8CC)
const TONE_BG: Record<WindowTone, string> = {
  white: 'bg-[#F5F7F2] text-[#1C1B16]',
  cream: 'bg-[#E0E5DA] text-[#1C1B16]',
  terminal: 'bg-[#1C1B16] text-[#E0E5DA]',
  yellow: 'bg-[#E0E5DA] text-[#1C1B16]',
  pink: 'bg-[#F6C8CC] text-[#1C1B16]',
  blue: 'bg-[#E0E5DA] text-[#1C1B16]',
  green: 'bg-[#807245] text-[#F5F7F2]',
  orange: 'bg-[#AF8D84] text-[#1C1B16]',
  violet: 'bg-[#F6C8CC] text-[#1C1B16]',
};

const SHADOW_CLASS = {
  sm: 'brutal-shadow-sm',
  md: 'brutal-shadow',
  lg: 'brutal-shadow-lg',
};

export function TerminalWindow({
  title,
  tone = 'white',
  rightSlot,
  children,
  className = '',
  bodyClassName = 'p-5',
  shadow = 'md',
}: TerminalWindowProps) {
  return (
    <div
      className={`brutal-border ${SHADOW_CLASS[shadow]} overflow-hidden flex flex-col ${TONE_BG[tone]} ${className}`}
    >
      {/* Terminal Chrome Bar */}
      <div className="bg-[#1C1B16] text-[#E0E5DA] px-3.5 py-2 border-b-[2.5px] border-[#1C1B16] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F6C8CC] border border-[#1C1B16]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#AF8D84] border border-[#1C1B16]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E0E5DA] border border-[#1C1B16]" />
          </div>
          <span className="font-mono text-[11px] sm:text-xs font-medium tracking-tight text-[#E0E5DA]/90 truncate">
            {title}
          </span>
        </div>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {/* Window Content */}
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
