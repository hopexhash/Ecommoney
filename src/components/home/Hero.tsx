import Link from "next/link";
import { getImageProps } from "next/image";
import { campaignImage } from "@/lib/campaign";
import { Logo } from "@/components/brand/Wordmark";

/**
 * Cinematic campaign hero: full-bleed, art-directed (landscape on desktop,
 * portrait on mobile), minimal centred copy. Swap the campaign files to change it.
 */
export function Hero() {
  const d = campaignImage("heroDesktop");
  const m = campaignImage("heroMobile");
  const common = { alt: d.alt, sizes: "100vw", loading: "eager" as const, quality: 75 };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: d.src, width: d.width, height: d.height });
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: m.src, width: m.width, height: m.height });

  return (
    <section className="relative mt-[calc(var(--announce-h)+var(--header-h))] h-[calc(100svh-var(--announce-h)-var(--header-h))] min-h-[560px] w-full overflow-hidden bg-espresso text-white" aria-labelledby="hero-title">
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source media="(max-width: 767px)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...rest} className="hero-drift absolute inset-0 h-full w-full object-cover object-[50%_35%] md:object-[60%_40%]" fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,25,25,0.08)_0%,rgba(25,25,25,0)_40%,rgba(25,25,25,0.45)_100%)]" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(25,25,25,0.38)_0%,rgba(25,25,25,0.12)_38%,rgba(25,25,25,0)_55%)] lg:block" />

      <div className="relative flex h-full flex-col items-center justify-end px-6 pb-[max(4.5rem,11vh)] text-center lg:mx-auto lg:max-w-[1680px] lg:items-start lg:px-(--gutter) lg:pb-[max(5rem,14vh)] lg:text-left 3xl:max-w-[1840px]">
        <div className="rise mb-6 text-white" style={{ animationDelay: "200ms" }}>
          <Logo size="lg" title={null} />
        </div>
        <h1 id="hero-title" className="heading rise max-w-[22ch] text-[clamp(1.6rem,3.4vw,3rem)] text-white lg:max-w-[16ch] lg:text-[clamp(2.4rem,3.4vw,4.4rem)] lg:leading-[1.08]" style={{ animationDelay: "350ms" }}>
          A step into the fairytale.
        </h1>
        <p className="rise mt-4 hidden text-[13px] tracking-[0.16em] text-white/85 uppercase lg:mt-5 lg:block lg:text-[13px] lg:tracking-[0.22em] 3xl:text-[14px]" style={{ animationDelay: "450ms" }}>
          The new standard of everyday elegance
        </p>
        <div className="rise mt-9 lg:mt-10" style={{ animationDelay: "550ms" }}>
          <Link href="/collections/all" className="btn btn-ghost-light">
            Discover the collection
          </Link>
        </div>
      </div>
      <a href="#collections-nav" className="absolute bottom-6 left-1/2 hidden h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-white/60 text-white transition-colors hover:bg-white hover:text-espresso md:flex" aria-label="Scroll to collections">
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true">
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" />
        </svg>
      </a>
    </section>
  );
}
