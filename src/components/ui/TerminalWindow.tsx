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
  white: 'bg-white text-[#111111]',
  cream: 'bg-[#FAF5E8] text-[#111111]',
  terminal: 'bg-[#141416] text-[#F5F5F0]',
  yellow: 'bg-[#FFE14D] text-[#111111]',
  pink: 'bg-[#FF7EB6] text-[#111111]',
  blue: 'bg-[#67B7FF] text-[#111111]',
  green: 'bg-[#5CE67D] text-[#111111]',
  orange: 'bg-[#FF9F43] text-[#111111]',
  violet: 'bg-[#B892FF] text-[#111111]',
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
      <div className="bg-[#18181B] text-[#E4E4E7] px-3.5 py-2 border-b-[2.5px] border-[#111111] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-[#111111]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFE14D] border border-[#111111]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#5CE67D] border border-[#111111]" />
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
