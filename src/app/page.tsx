import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { Hero } from "@/components/home/Hero";
import { ProductRail } from "@/components/product/ProductRail";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/Icons";
import { ARTICLES } from "@/data/journal";

export const metadata: Metadata = {
  title: { absolute: "MASAL — Premium Menswear | Quiet Luxury Denim & Matching Sets" },
  description:
    "MASAL is premium menswear for quiet luxury: timeless men's jeans and matching sets with old-money elegance and European sensibility. Complimentary EU shipping over €250.",
  alternates: { canonical: "/" },
};

const PRINCIPLES = [
  { n: "01", title: "Considered proportion", body: "Every cut begins with line and balance — how a garment falls, not how loudly it speaks." },
  { n: "02", title: "Restrained detail", body: "Tonal stitching, aged hardware, a debossed patch. Details to be discovered, never announced." },
  { n: "03", title: "Beyond seasons", body: "A deliberately quiet palette and timeless silhouettes, designed to stay in your wardrobe for years." },
  { n: "04", title: "Considered service", body: "Complimentary EU shipping over €250, 30-day returns and a care team that answers personally." },
];

export default async function HomePage() {
  const products = await getProducts();
  const cards = products.map(toCard);
  const newArrivals = cards.filter((p) => p.isNew).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sets = cards.filter((p) => p.collection === "sets").sort((a, b) => a.featuredRank - b.featuredRank).slice(0, 4);
  const denimLead = products.find((p) => p.handle === "essential-straight-denim") ?? products[0];

  return (
    <>
      <Hero />

      {/* Brand statement */}
      <section className="container-luxe py-24 text-center md:py-36" aria-labelledby="statement">
        <Reveal>
          <p className="eyebrow mb-8 text-muted">MASAL</p>
          <h2 id="statement" className="font-display mx-auto max-w-[18ch] text-[clamp(2.4rem,5.2vw,5rem)]">
            Timeless by nature. <em className="font-normal italic text-stone">Refined by design.</em>
          </h2>
          <p className="mx-auto mt-10 max-w-xl text-[15.5px] leading-[1.9] text-muted">
            MASAL makes the essentials a modern gentleman reaches for every day — premium denim and matching sets with
            exceptional silhouettes and quiet, deliberate details. Clothing that communicates quality without ever raising its voice.
          </p>
        </Reveal>
      </section>

      {/* Collections */}
      <section className="container-luxe pb-24 md:pb-36" aria-label="Collections">
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {[
            { href: "/collections/denim", eyebrow: "Six cuts · One standard", title: "The Denim Collection", img: "/images/campaign/tile-denim.webp", alt: "Folded MASAL denim on a travertine plinth in raking light, 3D render" },
            { href: "/collections/sets", eyebrow: "Made to be worn together", title: "The Set Collection", img: "/images/campaign/tile-sets.webp", alt: "A MASAL matching set hanging in an arched niche, 3D render" },
          ].map((c, i) => (
            <Reveal key={c.href} delay={i * 120}>
              <Link href={c.href} className="group relative block overflow-hidden bg-cream text-ivory">
                <div className="relative aspect-[4/5]">
                  <Image src={c.img} alt={c.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1800ms] ease-[var(--ease-luxe)] group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(21,21,21,0.55))]" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-7 md:p-10">
                  <p className="eyebrow mb-3 text-ivory/80">{c.eyebrow}</p>
                  <h3 className="font-display text-[clamp(2rem,3.4vw,3.2rem)]">{c.title}</h3>
                  <span className="label mt-5 inline-flex items-center gap-2">
                    Explore <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-luxe pb-24 md:pb-36" aria-labelledby="new-arrivals">
        <SectionHeading id="new-arrivals" eyebrow="Just in" title="New Arrivals" href="/collections/new-arrivals" cta="Shop new arrivals" />
        <ProductRail products={newArrivals} label="New arrivals" />
      </section>

      {/* Editorial feature */}
      <section className="bg-cream" aria-labelledby="denim-edit">
        <div className="container-luxe grid items-center gap-12 py-24 md:grid-cols-12 md:gap-16 md:py-32">
          <Reveal variant="image" className="relative aspect-[4/5] md:col-span-7 md:aspect-[5/4]">
            <Image src="/images/campaign/editorial-denim.webp" alt="MASAL denim in several washes, stacked on travertine in afternoon sun, 3D render" fill sizes="(min-width:768px) 58vw, 100vw" className="object-cover" />
          </Reveal>
          <Reveal className="md:col-span-5">
            <p className="eyebrow mb-6 text-muted">The Denim Edit</p>
            <h2 id="denim-edit" className="font-display text-[clamp(2.4rem,4.4vw,4.2rem)]">
              Denim, considered from hip to hem.
            </h2>
            <p className="mt-8 max-w-md text-[15.5px] leading-[1.9] text-muted">
              From a precise slim leg to a fluid wide leg and a pressed, trouser-cut tailored jean — six cuts finished with
              tobacco or tonal stitching, aged hardware and a debossed leather patch.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/collections/denim" className="btn btn-primary">Shop Jeans</Link>
              <Link href={`/products/${denimLead.handle}`} className="btn btn-outline">The Essential Straight</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sets grid */}
      <section className="container-luxe py-24 md:py-36" aria-labelledby="sets-heading">
        <SectionHeading id="sets-heading" eyebrow="Matching sets" title="The Set Collection" href="/collections/sets" cta="Shop all sets" />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {sets.map((p, i) => (
            <Reveal as="li" key={p.handle} delay={i * 90}>
              <ProductCard product={p} sizes="(min-width:1024px) 25vw, 50vw" />
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Principles */}
      <section className="border-y border-line" aria-labelledby="principles">
        <h2 id="principles" className="sr-only">The MASAL principles</h2>
        <div className="container-luxe grid divide-y divide-line md:grid-cols-4 md:divide-x md:divide-y-0">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.n} delay={i * 100} className="px-0 py-10 md:px-8 md:py-14 md:first:pl-0 md:last:pr-0">
              <p className="font-serif text-[15px] italic text-muted">{p.n}</p>
              <h3 className="label mt-4">{p.title}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Story teaser */}
      <section className="relative overflow-hidden bg-espresso text-ivory" aria-labelledby="story-teaser">
        <div className="container-luxe grid items-center gap-12 py-24 md:grid-cols-12 md:py-36">
          <Reveal className="md:col-span-5 md:col-start-1">
            <p className="eyebrow mb-6 text-taupe">Our Story</p>
            <h2 id="story-teaser" className="font-display text-[clamp(2.4rem,4.6vw,4.4rem)]">More than clothing. A way of life.</h2>
            <p className="mt-8 max-w-md text-[15.5px] leading-[1.9] text-ivory/75">
              In Turkish, masal means a tale — a story told and retold until it becomes timeless. We design clothes in that spirit:
              pieces you return to, year after year, because they simply feel right.
            </p>
            <Link href="/about" className="btn btn-ghost-light mt-10">Read our story</Link>
          </Reveal>
          <Reveal variant="image" className="relative aspect-[4/5] md:col-span-6 md:col-start-7">
            <Image src="/images/campaign/story-niche.webp" alt="An arched plaster niche with a MASAL set on a wooden hanger in soft sunlight, 3D render" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* Journal */}
      <section className="container-luxe py-24 md:py-36" aria-labelledby="journal-heading">
        <SectionHeading id="journal-heading" eyebrow="The Journal" title="Notes on Dressing Well" href="/journal" cta="Read the journal" />
        <ul className="grid gap-12 md:grid-cols-3 md:gap-6">
          {ARTICLES.slice(0, 3).map((a, i) => (
            <Reveal as="li" key={a.slug} delay={i * 100}>
              <Link href={`/journal/${a.slug}`} className="group block">
                <div className="img-zoom relative aspect-[4/3] bg-cream">
                  <Image src={a.image.src} alt={a.image.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                </div>
                <p className="eyebrow mt-6 text-muted">{a.category} · {a.readingTime} min read</p>
                <h3 className="font-display mt-3 text-[28px] leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{a.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{a.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
