interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact brand casing: UnFOG (capital U, lowercase n, capital F, O, G).
 * Magazine-cover masthead treatment: italic pink serif "Un" + towering condensed bold yellow "FOG".
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.82] ${className}`}
        aria-label="UnFOG"
      >
        <span className="font-editorial italic font-normal text-[5.2rem] sm:text-[6.8rem] lg:text-[8.2rem] unfog-stroke-lg-un pr-1 tracking-[-0.02em]">
          Un
        </span>
        <span className="font-cinema font-black text-[6rem] sm:text-[8rem] lg:text-[9.8rem] tracking-[0.015em] unfog-stroke-lg-fog">
          FOG
        </span>
      </span>
    );
  }

  const unSize = size === 'sm' ? 'text-[1.8rem]' : 'text-[2.2rem]';
  const fogSize = size === 'sm' ? 'text-[2.05rem]' : 'text-[2.55rem]';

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
