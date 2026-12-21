import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'yellow' | 'black' | 'white' | 'green' | 'pink' | 'blue' | 'orange';

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

// Strictly mapped to #807245 (Olive), #AF8D84 (Clay), #F6C8CC (Blush), #E0E5DA (Sage), #1C1B16 (Ink)
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  yellow: 'bg-[#807245] text-[#F5F7F2] hover:bg-[#6E623A]',
  black: 'bg-[#1C1B16] text-[#F6C8CC] hover:bg-[#2A2821]',
  white: 'bg-[#F5F7F2] text-[#1C1B16] hover:bg-[#E0E5DA]',
  green: 'bg-[#807245] text-[#F5F7F2] hover:bg-[#6E623A]',
  pink: 'bg-[#F6C8CC] text-[#1C1B16] hover:bg-[#EEB8BD]',
  blue: 'bg-[#E0E5DA] text-[#1C1B16] hover:bg-[#D4DBCC]',
  orange: 'bg-[#AF8D84] text-[#1C1B16] hover:bg-[#9F7D74]',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3.5 text-base gap-2.5',
};

export function BrutalButton({
  variant = 'yellow',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}: BrutalButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-mono font-bold uppercase tracking-wider brutal-border brutal-shadow-sm brutal-press-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
