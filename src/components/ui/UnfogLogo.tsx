interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact brand casing: UnFOG (capital U, lowercase n, capital F, O, G).
 * Visual treatment honors the Round 1 PPT wordmark: italic pink "Un" + heavy yellow "FOG".
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-none tracking-tight ${className}`}
        aria-label="UnFOG"
      >
        <span className="font-editorial italic font-bold text-[4.5rem] sm:text-[6.2rem] lg:text-[7.5rem] unfog-stroke-lg-un pr-1">
          Un
        </span>
        <span className="font-display font-bold text-[4rem] sm:text-[5.5rem] lg:text-[6.8rem] tracking-[-0.04em] unfog-stroke-lg-fog">
          FOG
        </span>
      </span>
    );
  }

  const unSize = size === 'sm' ? 'text-[1.75rem]' : 'text-[2.15rem]';
  const fogSize = size === 'sm' ? 'text-[1.5rem]' : 'text-[1.85rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none tracking-tight ${className}`}
      aria-label="UnFOG"
    >
      <span className={`font-editorial italic font-bold ${unSize} unfog-stroke-un pr-[2px]`}>
        Un
      </span>
      <span className={`font-display font-bold ${fogSize} tracking-[-0.04em] unfog-stroke-fog`}>
        FOG
      </span>
    </span>
  );
}
