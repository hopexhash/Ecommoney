import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { campaignImage } from "@/lib/campaign";

export const metadata: Metadata = {
  title: "Our Story",
  description: "BAGDATLI — a legacy of elegance. Our philosophy: timeless design, considered details and the quiet confidence of exceptional style.",
  alternates: { canonical: "/about" },
  openGraph: { images: [{ url: "/images/campaign/about-hero.webp", width: 2400, height: 1350, alt: "BAGDATLI still life, 3D render" }] },
};

const PRINCIPLES = [
  { n: "01", title: "Timeless over trend", text: "We design silhouettes meant to outlast seasons: clean lines, balanced proportions and colours that work together year after year." },
  { n: "02", title: "Considered details", text: "Tonal stitching, restrained hardware and a discreet signature. Details are there to be discovered, not announced." },
  { n: "03", title: "A focused wardrobe", text: "Rather than endless choice, we make a concise collection of essentials — denim and matching sets — and refine them continually." },
  { n: "04", title: "Honesty", text: "We describe our products plainly. Where an image is a 3D render rather than a photograph, we say so." },
];

export default function AboutPage() {
  const hero = campaignImage("brandStory");
  const detail = campaignImage("tileDenim");
  return (
    <>
      <section className="relative mt-[calc(var(--announce-h)+var(--header-h))] flex h-[calc(88svh-var(--header-h))] min-h-[520px] items-end overflow-hidden bg-espresso text-ivory" aria-labelledby="about-title">
        <Image src={hero.src} alt={hero.alt} fill preload sizes="100vw" className="hero-drift object-cover lg:object-[50%_14%]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,21,21,0.35)_0%,rgba(21,21,21,0)_40%,rgba(21,21,21,0.6)_100%)]" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(270deg,rgba(21,21,21,0.55)_0%,rgba(21,21,21,0.2)_40%,rgba(21,21,21,0)_60%)] lg:block" />
        <div className="container-luxe relative pb-16 md:pb-24 lg:flex lg:justify-end">
          <div className="lg:max-w-[42%] lg:text-right">
          <p className="eyebrow rise mb-5 text-ivory/80">Our story</p>
          <h1 id="about-title" className="heading rise max-w-4xl text-[clamp(2rem,4.6vw,4.4rem)] lg:text-[clamp(2.2rem,3.4vw,4rem)]" style={{ animationDelay: "120ms" }}>
            More than clothing. A way of life.
          </h1>
          </div>
        </div>
      </section>

      <section className="container-luxe grid gap-12 py-24 md:grid-cols-12 md:py-40">
        <Reveal className="md:col-span-5">
          <p className="eyebrow text-muted">Our philosophy</p>
          <p className="font-display mt-6 text-[clamp(1.9rem,3vw,2.8rem)] leading-[1.15]">True elegance is never defined by the moment. It is defined by what endures.</p>
        </Reveal>
        <Reveal className="space-y-6 text-[15.5px] leading-[1.9] text-muted md:col-span-6 md:col-start-7">
          <p>At BAGDATLI, we believe in timeless design, considered details and the quiet confidence of exceptional style.</p>
          <p>Every piece is selected with an appreciation for simplicity, quality and enduring sophistication — a focused wardrobe of denim and matching sets in a restrained palette of ivory, cream, taupe, espresso and charcoal, made to combine effortlessly.</p>
          <p>A style that transcends seasons. An identity that transcends trends. A legacy of elegance.</p>
        </Reveal>
      </section>

      <section className="bg-mist py-24 md:py-36" aria-labelledby="principles">
        <div className="container-luxe">
          <h2 id="principles" className="heading mb-16 text-[clamp(1.4rem,2.4vw,2rem)]">What we stand for</h2>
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
          <Image src={detail.src} alt={detail.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal className="md:col-span-5 md:col-start-8">
          <p className="eyebrow text-muted">The collection</p>
          <h2 className="heading mt-6 text-[clamp(1.4rem,2.4vw,2rem)]">Denim and sets, refined.</h2>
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
