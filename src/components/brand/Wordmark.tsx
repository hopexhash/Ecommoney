import Link from "next/link";

/**
 * The MASAL wordmark: Bodoni Moda capitals with wide, optically corrected
 * tracking. Used as a link in navigation and as a mark in brand moments.
 */
export function Wordmark({ className = "", href = "/", size = "md" }: { className?: string; href?: string | null; size?: "sm" | "md" | "lg" | "xl" }) {
  const sizes = { sm: "text-[15px]", md: "text-[19px] md:text-[21px]", lg: "text-[32px]", xl: "text-[clamp(3rem,12vw,11rem)]" };
  const mark = <span className={`wordmark leading-none ${sizes[size]} ${className}`}>Masal</span>;
  if (!href) return mark;
  return (
    <Link href={href} aria-label="MASAL — home" className="inline-flex items-center">
      {mark}
    </Link>
  );
}
