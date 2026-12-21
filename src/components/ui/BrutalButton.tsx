import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'yellow' | 'black' | 'white' | 'green' | 'pink' | 'blue' | 'orange';

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  yellow: 'bg-[#FACC15] text-[#09090B] border-[#09090B] hover:bg-[#FDE047]',
  black: 'bg-[#141418] text-[#FACC15] border-[#FACC15] hover:bg-[#FACC15] hover:text-[#09090B]',
  white: 'bg-[#FFFFFF] text-[#09090B] border-[#09090B] hover:bg-[#F4EFE2]',
  green: 'bg-[#4ADE80] text-[#09090B] border-[#09090B] hover:bg-[#86EFAC]',
  pink: 'bg-[#FB7185] text-[#09090B] border-[#09090B] hover:bg-[#FDA4AF]',
  blue: 'bg-[#27272E] text-[#F5F5F0] border-[#52525B] hover:border-[#FACC15]',
  orange: 'bg-[#FACC15] text-[#09090B] border-[#09090B] hover:bg-[#FDE047]',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-xs sm:text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2.5',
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
      className={`inline-flex items-center justify-center font-mono font-bold uppercase tracking-wider border-2 rounded-[3px] brutal-shadow-sm brutal-press-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
