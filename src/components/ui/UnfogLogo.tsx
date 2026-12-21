interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact brand casing: UnFOG (capital U, lowercase n, capital F, O, G).
 * Editorial treatment: italic pink serif "Un" paired with towering, bold condensed yellow "FOG".
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.86] ${className}`}
        aria-label="UnFOG"
      >
        <span className="font-editorial italic font-normal text-[5.4rem] sm:text-[7.2rem] lg:text-[8.6rem] unfog-stroke-lg-un pr-1.5 tracking-[-0.02em]">
          Un
        </span>
        <span className="font-cinema font-black text-[6.2rem] sm:text-[8.4rem] lg:text-[10.2rem] tracking-[0.01em] unfog-stroke-lg-fog">
          FOG
        </span>
      </span>
    );
  }

  const unSize = size === 'sm' ? 'text-[1.85rem]' : 'text-[2.3rem]';
  const fogSize = size === 'sm' ? 'text-[2.1rem]' : 'text-[2.65rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none ${className}`}
      aria-label="UnFOG"
    >
      <span className={`font-editorial italic font-normal ${unSize} unfog-stroke-un pr-[2px]`}>
        Un
      </span>
      <span className={`font-cinema font-black ${fogSize} tracking-[0.015em] unfog-stroke-fog`}>
        FOG
      </span>
    </span>
  );
}
