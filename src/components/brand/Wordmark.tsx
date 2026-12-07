import { LogoLink } from "./LogoLink";
import { LOCKUP_RATIO, LOCKUP_SRC, MONOGRAM_RATIO, MONOGRAM_SRC, WORDMARK_RATIO, WORDMARK_SRC } from "./logo-meta";

/**
 * BAGDATLI brand marks, rendered as CSS masks so they take the current text
 * colour: espresso on light surfaces, white over campaign imagery.
 *  - wordmark: "BAGDATLI" in Bodoni Moda (header, footer)
 *  - lockup:   wordmark with "A LEGACY OF ELEGANCE." beneath (hero, launch)
 *  - monogram: the B mark (favicon, small brand moments)
 * Sized by height; width follows each mark's aspect ratio.
 */
const MARKS = {
  wordmark: { src: WORDMARK_SRC, ratio: WORDMARK_RATIO },
  lockup: { src: LOCKUP_SRC, ratio: LOCKUP_RATIO },
  monogram: { src: MONOGRAM_SRC, ratio: MONOGRAM_RATIO },
} as const;
type Mark = keyof typeof MARKS;

const HEIGHTS: Record<Mark, Record<"xs" | "sm" | "md" | "lg" | "xl", string>> = {
  wordmark: { xs: "h-[11px]", sm: "h-[15px]", md: "h-[16px] md:h-[19px] 3xl:h-[21px]", lg: "h-[22px] md:h-[26px]", xl: "h-[clamp(1.6rem,4.5vw,3.4rem)]" },
  lockup: { xs: "h-[22px]", sm: "h-[30px]", md: "h-[40px]", lg: "h-[46px] md:h-[60px]", xl: "h-[clamp(3rem,9vw,6.5rem)]" },
  monogram: { xs: "h-[18px]", sm: "h-[24px]", md: "h-[32px]", lg: "h-[44px]", xl: "h-[64px]" },
};

type Size = keyof (typeof HEIGHTS)["wordmark"];

export function Logo({ className = "", size = "md", mark = "wordmark", title = "BAGDATLI" }: { className?: string; size?: Size; mark?: Mark; title?: string | null }) {
  const { src, ratio } = MARKS[mark];
  return (
    <span
      className={`block ${HEIGHTS[mark][size]} ${className}`}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      style={{
        aspectRatio: String(ratio),
        backgroundColor: "currentColor",
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/** Header wordmark: "BAGDATLI" set as live text in Arial Black. */
export function HeaderWordmark({ className = "", size = "md" }: { className?: string; size?: "sm" | "md" }) {
  const text = size === "sm" ? "text-[19px]" : "text-[19px] md:text-[22px] 3xl:text-[24px]";
  return (
    <LogoLink href="/">
      <span className={`font-heavy block font-black leading-none tracking-[0.06em] [font-synthesis:none] ${text} ${className}`}>BAGDATLI</span>
    </LogoLink>
  );
}

export function Wordmark({ className = "", href = "/", size = "md", mark = "wordmark" }: { className?: string; href?: string | null; size?: Size; mark?: Mark }) {
  if (!href) return <Logo className={className} size={size} mark={mark} />;
  return (
    <LogoLink href={href}>
      <Logo className={className} size={size} mark={mark} title={null} />
    </LogoLink>
  );
}
