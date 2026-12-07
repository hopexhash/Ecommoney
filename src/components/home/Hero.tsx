import Link from "next/link";
import { getImageProps } from "next/image";

/**
 * Campaign hero. Art-directed: landscape image on desktop, portrait on mobile.
 * Replace the files in /public/images/campaign with campaign photography at
 * any time — the layout, crop and overlay are tuned for warm, neutral images.
 */
export function Hero() {
  const common = { alt: "MASAL campaign: a matching set hanging in a sunlit arched plaster niche beside folded premium denim on travertine, 3D render", sizes: "100vw", loading: "eager" as const, quality: 82 };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: "/images/campaign/hero-desktop.webp", width: 2400, height: 1350 });
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: "/images/campaign/hero-mobile.webp", width: 1080, height: 1500 });

  return (
    <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-espresso text-ivory" aria-labelledby="hero-title">
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source media="(max-width: 767px)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...rest} className="hero-drift absolute inset-0 h-full w-full object-cover object-[60%_50%]" fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,21,21,0.42)_0%,rgba(21,21,21,0)_28%,rgba(21,21,21,0)_45%,rgba(21,21,21,0.58)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_85%,rgba(21,21,21,0.35),transparent_55%)]" />

      <div className="container-luxe relative flex h-full flex-col justify-end pb-[max(4.5rem,9vh)]">
        <p className="eyebrow rise mb-6 text-ivory/80" style={{ animationDelay: "250ms" }}>
          The Launch Collection
        </p>
        <h1 id="hero-title" className="font-display rise max-w-[15ch] text-[clamp(2.9rem,7.4vw,7.6rem)] uppercase leading-[0.94] tracking-[-0.005em]" style={{ animationDelay: "400ms" }}>
          The Art of Understated Luxury.
        </h1>
        <p className="rise mt-7 max-w-[34rem] text-[15px] leading-relaxed text-ivory/85 md:text-[16px]" style={{ animationDelay: "650ms" }}>
          Timeless essentials. Exceptional silhouettes. Designed to be worn beyond seasons.
        </p>
        <div className="rise mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "850ms" }}>
          <Link href="/collections/all" className="btn btn-light">Discover the Collection</Link>
          <Link href="/about" className="btn btn-ghost-light">Explore MASAL</Link>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-[var(--gutter)] hidden items-center gap-3 md:flex" aria-hidden="true">
        <span className="eyebrow text-[9.5px] text-ivory/70">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-ivory/25">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.4s_var(--ease-luxe)_infinite] bg-ivory" />
        </span>
      </div>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}60%,100%{transform:translateY(200%)}}`}</style>
    </section>
  );
}
