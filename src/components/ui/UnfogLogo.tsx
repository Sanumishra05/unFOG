interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact brand casing: UnFOG (capital U, lowercase n, capital F, O, G).
 * Heavy slanted Archivo Black display treatment matching the reference poster:
 * Pure White italic/skewed "Un" + Oversized Bright Yellow (#FFD900) "FOG" with hard black drop shadow.
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.86] -skew-x-[10deg] ${className}`}
        aria-label="UnFOG"
      >
        <span className="font-poster text-[4.8rem] sm:text-[6.8rem] lg:text-[8.1rem] tracking-[-0.04em] unfog-poster-un">
          Un
        </span>
        <span className="font-poster text-[4.8rem] sm:text-[6.8rem] lg:text-[8.1rem] tracking-[-0.03em] unfog-poster-fog">
          FOG
        </span>
      </span>
    );
  }

  const sizing = size === 'sm' ? 'text-[1.55rem]' : 'text-[2.1rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none -skew-x-[10deg] ${className}`}
      aria-label="UnFOG"
    >
      <span className={`font-poster ${sizing} tracking-[-0.03em] unfog-nav-un`}>Un</span>
      <span className={`font-poster ${sizing} tracking-[-0.02em] unfog-nav-fog`}>FOG</span>
    </span>
  );
}
