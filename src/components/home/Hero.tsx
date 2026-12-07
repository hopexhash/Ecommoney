import Link from "next/link";
import { getImageProps } from "next/image";
import { campaignImage } from "@/lib/campaign";
import { Logo } from "@/components/brand/Wordmark";
import { ScrollCue } from "./ScrollCue";
import { SplitWords } from "@/components/ui/SplitWords";

/**
 * Cinematic campaign hero: full-bleed, art-directed (landscape on desktop,
 * portrait on mobile), minimal centred copy. Swap the campaign files to change it.
 */
export function Hero() {
  const d = campaignImage("heroDesktop");
  const m = campaignImage("heroMobile");
  const common = { alt: d.alt, sizes: "100vw", loading: "eager" as const, quality: 90 };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: d.src, width: d.width, height: d.height });
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: m.src, width: m.width, height: m.height });

  // Phones use --hero-vh (set once on load in the root layout) instead of a live
  // viewport unit, so the image doesn't rescale when the address bar hides.
  // Below lg the banner is ~70% of the screen with the copy centred and the
  // scroll button resting on its lower edge; desktop keeps the left-aligned layout.
  return (
    <section className="relative z-10 mt-[calc(var(--announce-h)+var(--header-h))] h-[calc(var(--hero-vh,100svh)*0.7)] min-h-[440px] w-full bg-ivory text-white lg:h-[calc(78svh-var(--announce-h)-var(--header-h))] lg:min-h-[560px]" aria-labelledby="hero-title">
      {/* Unveiled from the ivory ground on load (clip-path, so it paints at once). */}
      <div className="hero-frame absolute inset-0 overflow-hidden bg-sand">
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source media="(max-width: 767px)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...rest} className="hero-drift absolute inset-0 h-full w-full object-cover object-[50%_12%] md:object-[60%_30%] lg:object-[60%_0%] lg:origin-top" fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,25,25,0.08)_0%,rgba(25,25,25,0)_40%,rgba(25,25,25,0.45)_100%)]" />
      <div className="absolute inset-0 bg-[rgba(25,25,25,0.18)] lg:hidden" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(25,25,25,0.38)_0%,rgba(25,25,25,0.12)_38%,rgba(25,25,25,0)_55%)] lg:block" />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center px-6 pb-6 text-center lg:mx-auto lg:justify-end lg:max-w-[1680px] lg:items-start lg:px-(--gutter) lg:pb-[max(4rem,10vh)] lg:text-left 3xl:max-w-[1840px]">
        <div className="rise mb-5 text-white lg:mb-8" style={{ "--d": "200ms", "--di": "450ms" } as React.CSSProperties}>
          <Logo size="lg" title={null} className="mx-auto lg:mx-0" />
          <p className="mt-3 pl-[0.42em] font-wordmark text-[11px] tracking-[0.42em] text-white/85 uppercase lg:mt-4 lg:pl-0 lg:text-[12px]">A legacy of elegance.</p>
        </div>
        <h1 id="hero-title" className="heading words-in max-w-[22ch] text-[clamp(1.3rem,5.6vw,2.2rem)] text-white lg:max-w-none lg:text-[clamp(2.2rem,3.1vw,4rem)] lg:leading-[1.1]">
          <SplitWords lines={["Timeless style.", "Distinctive character."]} />
        </h1>
        <p className="rise mt-5 hidden max-w-[44ch] text-[14px] leading-[1.8] text-white/85 lg:block 3xl:text-[15px]" style={{ "--d": "520ms", "--di": "980ms" } as React.CSSProperties}>
          Discover a considered collection of timeless essentials, refined silhouettes and enduring sophistication.
        </p>
        <div className="rise mt-8 lg:mt-10" style={{ "--d": "620ms", "--di": "1100ms" } as React.CSSProperties}>
          <Link href="/collections/all" className="btn btn-ghost-light">
            Discover the collection
          </Link>
        </div>
      </div>
      <ScrollCue target="featured" />
    </section>
  );
}
