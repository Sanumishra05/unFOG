interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact 1:1 Reference Wordmark:
 * - "Un": Tall condensed bold italic white (Barlow Condensed 800/900 italic)
 * - "FOG": Massive wide geometric slanted bright yellow (Archivo Black skewed -10deg)
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.84] ${className}`}
        aria-label="UnFOG"
      >
        <span
          className="font-cinema italic font-black text-[5.9rem] sm:text-[7.9rem] lg:text-[9.2rem] xl:text-[9.8rem] tracking-[-0.035em] text-[#FFFFFF] pr-1.5"
          style={{
            WebkitTextStroke: '2px #0B0B0B',
            paintOrder: 'stroke fill',
            textShadow: '6px 6px 0px #0B0B0B',
          }}
        >
          Un
        </span>
        <span
          className="font-poster inline-block -skew-x-[11deg] scale-x-[1.04] origin-bottom-left text-[5.55rem] sm:text-[7.4rem] lg:text-[8.65rem] xl:text-[9.2rem] tracking-[-0.035em] text-[#FFD400]"
          style={{
            WebkitTextStroke: '2.5px #0B0B0B',
            paintOrder: 'stroke fill',
            textShadow: '7px 7px 0px #0B0B0B',
          }}
        >
          FOG
        </span>
      </span>
    );
  }

  const unCls = size === 'sm' ? 'text-[1.88rem]' : 'text-[2.35rem]';
  const fogCls = size === 'sm' ? 'text-[1.76rem]' : 'text-[2.2rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none ${className}`}
      aria-label="UnFOG"
    >
      <span className={`font-cinema italic font-black ${unCls} tracking-[-0.025em] text-[#FFFFFF] pr-[2px]`}>
        Un
      </span>
      <span className={`font-poster inline-block -skew-x-[11deg] scale-x-[1.03] origin-bottom-left ${fogCls} tracking-[-0.03em] text-[#FFD400]`}>
        FOG
      </span>
    </span>
  );
}
