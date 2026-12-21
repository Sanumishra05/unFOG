interface UnfogLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

/**
 * Exact 1:1 Reference Wordmark:
 * - "Un": Tall ultra-condensed bold slanted white ("Anton" cap-height 0.78em, skewed -11deg)
 * - "FOG": Squared Eurostile-block heavy slanted yellow ("Russo One" cap-height 0.70em, skewed -11deg)
 * Ratio 1 : 1.114 locks top & bottom cap-heights dead-even across all viewports.
 */
export function UnfogLogo({ size = 'md', className = '' }: UnfogLogoProps) {
  if (size === 'hero') {
    return (
      <span
        className={`inline-flex items-baseline select-none leading-[0.86] ${className}`}
        aria-label="UnFOG"
      >
        <span
          className="font-un inline-block -skew-x-[11deg] origin-bottom-left text-[5.4rem] sm:text-[7.2rem] lg:text-[8.1rem] xl:text-[8.9rem] tracking-[-0.015em] text-[#FFFFFF] pr-1.5"
          style={{
            WebkitTextStroke: '2px #0B0B0B',
            paintOrder: 'stroke fill',
            textShadow: '7px 7px 0px #0B0B0B',
          }}
        >
          Un
        </span>
        <span
          className="font-fog inline-block -skew-x-[11deg] origin-bottom-left text-[6.0rem] sm:text-[8.0rem] lg:text-[9.0rem] xl:text-[9.9rem] tracking-[-0.035em] text-[#FFD400]"
          style={{
            WebkitTextStroke: '2.5px #0B0B0B',
            paintOrder: 'stroke fill',
            textShadow: '8px 8px 0px #0B0B0B',
          }}
        >
          FOG
        </span>
      </span>
    );
  }

  const unCls = size === 'sm' ? 'text-[1.72rem]' : 'text-[2.15rem]';
  const fogCls = size === 'sm' ? 'text-[1.92rem]' : 'text-[2.4rem]';

  return (
    <span
      className={`inline-flex items-baseline select-none leading-none ${className}`}
      aria-label="UnFOG"
    >
      <span
        className={`font-un inline-block -skew-x-[11deg] origin-bottom-left ${unCls} tracking-[-0.01em] text-[#FFFFFF] pr-[2px]`}
      >
        Un
      </span>
      <span
        className={`font-fog inline-block -skew-x-[11deg] origin-bottom-left ${fogCls} tracking-[-0.03em] text-[#FFD400]`}
      >
        FOG
      </span>
    </span>
  );
}
