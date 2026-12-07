import Link from "next/link";
import { LOGO_RATIO, LOGO_SRC } from "./logo-meta";

/**
 * The MASAL signature logo. Rendered as a CSS mask so it takes the current
 * text colour: dark brown on light surfaces, white over campaign imagery.
 * Sized by height; width follows the logo's aspect ratio.
 */
const HEIGHTS = { xs: "h-[22px]", sm: "h-[30px]", md: "h-[34px] md:h-[40px]", lg: "h-[56px] md:h-[64px]", xl: "h-[clamp(4rem,12vw,9rem)]" } as const;

export function Logo({ className = "", size = "md", title = "MASAL" }: { className?: string; size?: keyof typeof HEIGHTS; title?: string | null }) {
  return (
    <span
      className={`block ${HEIGHTS[size]} ${className}`}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      style={{
        aspectRatio: String(LOGO_RATIO),
        backgroundColor: "currentColor",
        WebkitMaskImage: `url(${LOGO_SRC})`,
        maskImage: `url(${LOGO_SRC})`,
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

export function Wordmark({ className = "", href = "/", size = "md" }: { className?: string; href?: string | null; size?: keyof typeof HEIGHTS }) {
  if (!href) return <Logo className={className} size={size} />;
  return (
    <Link href={href} aria-label="MASAL — home" className="inline-flex items-center">
      <Logo className={className} size={size} title={null} />
    </Link>
  );
}
