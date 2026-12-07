import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Our Story",
  description: "MASAL is a menswear house for quiet luxury — timeless denim and matching sets designed to be worn beyond seasons.",
  alternates: { canonical: "/about" },
  openGraph: { images: [{ url: "/images/campaign/about-hero.webp", width: 2400, height: 1350, alt: "MASAL still life, 3D render" }] },
};

const PRINCIPLES = [
  { n: "01", title: "Timeless over trend", text: "We design silhouettes meant to outlast seasons: clean lines, balanced proportions and colours that work together year after year." },
  { n: "02", title: "Considered details", text: "Tonal stitching, restrained hardware and a discreet signature. Details are there to be discovered, not announced." },
  { n: "03", title: "A focused wardrobe", text: "Rather than endless choice, we make a concise collection of essentials — denim and matching sets — and refine them continually." },
  { n: "04", title: "Honesty", text: "We describe our products plainly. Where an image is a 3D render rather than a photograph, we say so." },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative flex h-[88svh] min-h-[560px] items-end overflow-hidden bg-espresso text-ivory" aria-labelledby="about-title">
        <Image src="/images/campaign/about-hero.webp" alt="A MASAL knit set on a hanger in an arched plaster niche beside folded denim, 3D render" fill preload sizes="100vw" className="hero-drift object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,21,21,0.35)_0%,rgba(21,21,21,0)_40%,rgba(21,21,21,0.6)_100%)]" />
        <div className="container-luxe relative pb-16 md:pb-24">
          <p className="eyebrow rise mb-5 text-ivory/80">Our story</p>
          <h1 id="about-title" className="font-display rise max-w-4xl text-[clamp(2.8rem,6.6vw,6.8rem)] leading-[0.98]" style={{ animationDelay: "120ms" }}>
            More than clothing. A way of life.
          </h1>
        </div>
      </section>

      <section className="container-luxe grid gap-12 py-24 md:grid-cols-12 md:py-40">
        <Reveal className="md:col-span-5">
          <p className="eyebrow text-muted">The name</p>
          <p className="font-display mt-6 text-[clamp(1.9rem,3vw,2.8rem)] leading-[1.15]">In Turkish, masal means a tale — a story told and retold until it becomes timeless.</p>
        </Reveal>
        <Reveal className="space-y-6 text-[15.5px] leading-[1.9] text-muted md:col-span-6 md:col-start-7">
          <p>MASAL began with a simple conviction: that the clothes a man reaches for most are rarely the loudest. They are the ones that fit well, feel right and look as considered in ten years as they do today.</p>
          <p>We make a focused wardrobe of premium denim and matching sets in a restrained palette of ivory, cream, taupe, espresso and charcoal — pieces that combine with one another effortlessly and carry an understated, old-money sensibility.</p>
          <p>Timeless by nature. Refined by design. It is not a slogan so much as a brief we return to with every piece.</p>
        </Reveal>
      </section>

      <section className="bg-cream py-24 md:py-36" aria-labelledby="principles">
        <div className="container-luxe">
          <h2 id="principles" className="font-display mb-16 text-[clamp(2.2rem,4vw,3.6rem)]">What we stand for</h2>
          <ul className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p) => (
              <li key={p.n} className="border-t border-line-strong pt-6">
                <span className="font-display text-[1.4rem] text-muted">{p.n}</span>
                <h3 className="label mt-5">{p.title}</h3>
                <p className="mt-4 text-[14px] leading-[1.8] text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-luxe grid items-center gap-12 py-24 md:grid-cols-12 md:py-40">
        <Reveal variant="image" className="relative aspect-[4/5] md:col-span-6">
          <Image src="/images/campaign/about-detail.webp" alt="Folded MASAL denim and a hanging set in warm sunlight, 3D render" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal className="md:col-span-5 md:col-start-8">
          <p className="eyebrow text-muted">The collection</p>
          <h2 className="font-display mt-6 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05]">Denim and sets, refined.</h2>
          <p className="mt-6 text-[15.5px] leading-[1.9] text-muted">Six cuts of jeans, from an essential straight leg to a tailored trouser-like fit, and six matching sets for days that ask for ease without compromise.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/collections/denim" className="btn btn-primary">Shop jeans</Link>
            <Link href="/collections/sets" className="btn btn-outline">Shop sets</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
