import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'yellow' | 'black' | 'white' | 'green' | 'pink' | 'blue' | 'orange';

interface BrutalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  yellow: 'bg-[#FFE14D] text-[#111111]',
  black: 'bg-[#111111] text-[#FAF5E8]',
  white: 'bg-white text-[#111111]',
  green: 'bg-[#5CE67D] text-[#111111]',
  pink: 'bg-[#FF7EB6] text-[#111111]',
  blue: 'bg-[#67B7FF] text-[#111111]',
  orange: 'bg-[#FF9F43] text-[#111111]',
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
