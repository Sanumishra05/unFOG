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

const TONE_BG: Record<WindowTone, string> = {
  white: 'bg-[#141418] text-[#F5F5F0] border-[#32323B]',
  cream: 'bg-[#18181E] text-[#F5F5F0] border-[#32323B]',
  terminal: 'bg-[#111114] text-[#F5F5F0] border-[#F5F5F0]',
  yellow: 'bg-[#FACC15] text-[#09090B] border-[#09090B]',
  pink: 'bg-[#FB7185] text-[#09090B] border-[#09090B]',
  blue: 'bg-[#18181E] text-[#F5F5F0] border-[#FACC15]',
  green: 'bg-[#141A16] text-[#F5F5F0] border-[#4ADE80]',
  orange: 'bg-[#1B1914] text-[#F5F5F0] border-[#FACC15]',
  violet: 'bg-[#1B1518] text-[#F5F5F0] border-[#FB7185]',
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
      className={`border-2 rounded-[4px] ${SHADOW_CLASS[shadow]} overflow-hidden flex flex-col ${TONE_BG[tone]} ${className}`}
    >
      {/* Terminal Chrome Bar */}
      <div className="bg-[#0D0D0F] text-[#E4E4E7] px-3.5 py-2 border-b border-[#2A2A32] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" />
          </div>
          <span className="font-mono text-[11px] sm:text-xs font-medium tracking-tight text-[#D4D4D8] truncate">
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
