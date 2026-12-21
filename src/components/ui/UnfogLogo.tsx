interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact brand casing: UnFOG (capital U, lowercase n, capital F, O, G).
 * Matches reference poster: bold condensed italic pure-white "Un" + blazing signal-yellow "FOG".
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.82] ${className}`}
        aria-label="UnFOG"
      >
        <span className="font-cinema italic font-black text-[6.5rem] sm:text-[8.6rem] lg:text-[10.4rem] tracking-[-0.03em] unfog-poster-un pr-0.5">
          Un
        </span>
        <span className="font-cinema italic font-black text-[6.5rem] sm:text-[8.6rem] lg:text-[10.4rem] tracking-[-0.02em] unfog-poster-fog">
          FOG
        </span>
      </span>
    );
  }

  const sizing = size === 'sm' ? 'text-[1.85rem]' : 'text-[2.45rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none ${className}`}
      aria-label="UnFOG"
    >
      <span className={`font-cinema italic font-black ${sizing} tracking-[-0.02em] unfog-nav-un`}>
        Un
      </span>
      <span className={`font-cinema italic font-black ${sizing} tracking-[-0.01em] unfog-nav-fog`}>
        FOG
      </span>
    </span>
  );
}
