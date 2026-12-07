import { LogoLink } from "./LogoLink";
import { LOCKUP_RATIO, LOCKUP_SRC, MONOGRAM_RATIO, MONOGRAM_SRC, WORDMARK_RATIO, WORDMARK_SRC } from "./logo-meta";

/**
 * BAGDATLI brand marks, rendered as CSS masks so they take the current text
 * colour: espresso on light surfaces, white over campaign imagery.
 *  - wordmark: the supplied BAGDATLI logo (header, menus)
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
  wordmark: { xs: "h-[12px]", sm: "h-[18px]", md: "h-[18px] md:h-[21px] 3xl:h-[23px]", lg: "h-[26px] md:h-[32px]", xl: "h-[clamp(1.6rem,4.5vw,3.4rem)]" },
  lockup: { xs: "h-[22px]", sm: "h-[30px]", md: "h-[40px]", lg: "h-[46px] md:h-[60px]", xl: "h-[clamp(3rem,9vw,6.5rem)]" },
  monogram: { xs: "h-[18px]", sm: "h-[24px]", md: "h-[32px]", lg: "h-[40px] md:h-[56px]", xl: "h-[64px]" },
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

/** Header wordmark: the BAGDATLI logo, linking home. */
export function HeaderWordmark({ className = "", size = "md" }: { className?: string; size?: "sm" | "md" }) {
  return (
    <LogoLink href="/">
      <Logo size={size} title={null} className={className} />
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
