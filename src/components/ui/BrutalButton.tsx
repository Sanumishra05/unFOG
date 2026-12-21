import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'yellow' | 'black' | 'white' | 'green' | 'pink' | 'blue' | 'orange';

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  yellow: 'bg-[#FFD900] text-[#0B0B0B] border-[#0B0B0B] hover:bg-[#FFFFFF]',
  black: 'bg-[#0B0B0B] text-[#FFFFFF] border-[#FFFFFF] hover:bg-[#171717] hover:border-[#FFD900] hover:text-[#FFD900]',
  white: 'bg-[#FFFFFF] text-[#0B0B0B] border-[#0B0B0B] hover:bg-[#F5EBDD]',
  green: 'bg-[#20E879] text-[#0B0B0B] border-[#0B0B0B] hover:bg-[#FFFFFF]',
  pink: 'bg-[#F04F8D] text-[#0B0B0B] border-[#0B0B0B] hover:bg-[#FFFFFF]',
  blue: 'bg-[#171717] text-[#FFFFFF] border-[#404040] hover:border-[#FFD900]',
  orange: 'bg-[#FFD900] text-[#0B0B0B] border-[#0B0B0B] hover:bg-[#FFFFFF]',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-xs sm:text-sm gap-2',
  lg: 'px-6 py-3.5 text-xs sm:text-sm gap-2.5',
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
      className={`inline-flex items-center justify-center font-mono font-bold uppercase tracking-wider border-2 brutal-shadow-sm brutal-press-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
