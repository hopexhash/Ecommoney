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
  // The ::before strip runs up behind the header, so pulling the page down
  // (pull-to-refresh) shows espresso, matching the header, not a white gap.
  return (
    <section className="relative z-10 mt-[calc(var(--announce-h)+var(--header-h))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-[100svh] before:bg-espresso before:content-[''] h-[calc(var(--hero-vh,100svh)*0.7)] min-h-[440px] w-full bg-ivory text-white lg:h-[calc(78svh-var(--announce-h)-var(--header-h))] lg:min-h-[560px]" aria-labelledby="hero-title">
      {/* Unveiled from the ivory ground on load (clip-path, so it paints at once). */}
      <div className="hero-frame absolute inset-0 overflow-hidden bg-sand">
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source media="(max-width: 767px)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...rest} className="hero-drift absolute inset-0 h-full w-full object-cover object-[50%_40%] md:object-[60%_30%] lg:object-[60%_0%] lg:origin-top" fetchPriority="high" />
      </picture>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,25,25,0.08)_0%,rgba(25,25,25,0)_40%,rgba(25,25,25,0.45)_100%)]" />
      <div className="absolute inset-0 bg-[rgba(20,17,14,0.38)]" />
      </div>

      {/* Centred campaign copy: white BB monogram, season, rounded call to action. */}
      <div className="relative flex h-full flex-col items-center justify-end px-6 pb-20 text-center md:justify-center md:pb-6">
        <div className="rise mb-7 text-white md:mb-9" style={{ "--d": "200ms", "--di": "450ms" } as React.CSSProperties}>
          <Logo mark="monogram" size="lg" title="BAGDATLI" className="mx-auto" />
        </div>
        <p className="rise text-[12px] font-medium uppercase tracking-[0.28em] text-white/90 md:text-[12.5px]" style={{ "--d": "320ms", "--di": "700ms" } as React.CSSProperties}>
          Now live
        </p>
        <h1 id="hero-title" className="heading words-in mt-5 text-[clamp(1.35rem,4.6vw,1.9rem)] tracking-[0.18em] text-white md:mt-6 lg:text-[clamp(1.6rem,2vw,2.3rem)]" style={{ "--words-delay": "420ms" } as React.CSSProperties}>
          <SplitWords text="Fall/Winter 26" />
        </h1>
        <div className="rise mt-8 md:mt-10" style={{ "--d": "620ms", "--di": "1100ms" } as React.CSSProperties}>
          <Link href="/collections/new-arrivals" className="btn btn-ghost-light rounded-full px-12 md:px-14">
            Shop now
          </Link>
        </div>
      </div>
      <ScrollCue target="featured" />
    </section>
  );
}
