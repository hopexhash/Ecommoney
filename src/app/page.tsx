import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { campaignImage } from "@/lib/campaign";
import { Hero } from "@/components/home/Hero";
import { ProductRail } from "@/components/product/ProductRail";
import { ProductTabs } from "@/components/home/ProductTabs";
import { Reveal } from "@/components/ui/Reveal";
import { SplitWords } from "@/components/ui/SplitWords";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

export const metadata: Metadata = {
  title: { absolute: "BAGDATLI — A Legacy of Elegance | Luxury Menswear, Denim & Matching Sets" },
  description:
    "BAGDATLI is a European fashion house of understated luxury. Timeless men's jeans and matching sets with refined silhouettes and enduring sophistication. A legacy of elegance.",
  alternates: { canonical: "/" },
};

/** Homepage "Denim / Sets" image blocks — switched off for now, kept for later. */
const SHOW_COLLECTION_BLOCKS = false;

const WORLD = [
  { slot: "worldDenim", title: "The Denim Edit", href: "/journal/how-to-choose-the-right-jean-fit" },
  { slot: "worldEffortless", title: "Effortless Everyday", href: "/journal/how-to-wear-a-matching-set" },
  { slot: "worldEssentials", title: "Timeless Essentials", href: "/journal/the-quiet-luxury-wardrobe" },
  { slot: "worldSimplicity", title: "The Art of Simplicity", href: "/journal/caring-for-premium-denim" },
] as const;

export default async function HomePage() {
  const products = await getProducts();
  const cards = products.map(toCard);
  const newArrivals = [...cards].sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const denim = cards.filter((p) => p.collection === "denim").sort((a, b) => a.featuredRank - b.featuredRank);
  const sets = cards.filter((p) => p.collection === "sets").sort((a, b) => a.featuredRank - b.featuredRank);
  // Curated ranking (featuredRank) until real sales data is available from the store.
  const bestsellers = [...cards].sort((a, b) => a.featuredRank - b.featuredRank || (a.collection < b.collection ? -1 : 1)).slice(0, 10);
  const tileDenim = campaignImage("tileDenim");
  const tileSets = campaignImage("tileSets");
  const editorial = campaignImage("editorial");
  const story = campaignImage("philosophy");

  return (
    <>
      {/* 1 — Campaign */}
      <Hero />

      {/* 2 — Bestsellers | New arrivals */}
      <section id="featured" className="container-luxe scroll-mt-[calc(var(--header-h)+1rem)] py-14 md:py-28" aria-labelledby="featured-title">
        <h2 id="featured-title" className="sr-only">Bestsellers and new arrivals</h2>
        <ProductTabs
          tabs={[
            { id: "bestsellers", label: "Bestsellers", products: bestsellers, href: "/collections/all", cta: "View all" },
            { id: "new-arrivals", label: "New Arrivals", products: newArrivals, href: "/collections/new-arrivals", cta: "View all" },
          ]}
        />
      </section>

      {/* 3 — Editorial campaign (cinematic when the wide campaign image exists, split otherwise) */}
      {editorial.width > editorial.height ? (
        <section className="relative overflow-hidden bg-espresso text-white" aria-labelledby="editorial">
          <div className="relative aspect-[4/5] md:aspect-[16/8]">
            <Image src={editorial.src} alt={editorial.alt} fill sizes="100vw" className="object-cover object-[60%_50%]" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(25,25,25,0.5)_0%,rgba(25,25,25,0.15)_45%,rgba(25,25,25,0)_70%)]" />
            <div className="container-luxe absolute inset-0 flex items-end pb-12 md:items-center md:pb-0">
              <Reveal className="max-w-md">
                <EditorialCopy light />
              </Reveal>
            </div>
          </div>
        </section>
      ) : (
        <section className="grid bg-white md:grid-cols-2" aria-labelledby="editorial">
          <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[720px] lg:h-[clamp(640px,88vh,980px)] lg:min-h-0">
            <Image src={editorial.src} alt={editorial.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[40%_50%]" />
          </div>
          <div className="flex items-center bg-mist px-(--gutter) py-20 text-espresso md:px-[8%] md:py-24">
            <Reveal className="max-w-md">
              <EditorialCopy />
            </Reveal>
          </div>
        </section>
      )}

      {/* 4 — Signature denim */}
      <section className="container-luxe pt-24 md:pt-32" aria-labelledby="signature-denim">
        <ProductRail id="signature-denim" eyebrow="Jeans" title="Signature Denim" label="Signature denim" products={denim} href="/collections/denim" cta="Shop all jeans" />
      </section>

      {/* 5 — Signature sets */}
      <section className="container-luxe py-24 md:py-32" aria-labelledby="signature-sets">
        <ProductRail id="signature-sets" eyebrow="Matching sets" title="Signature Sets" label="Signature sets" products={sets} href="/collections/sets" cta="Shop all sets" />
      </section>

      {/* 6 — Collection navigation (hidden for now — set SHOW_COLLECTION_BLOCKS to true to bring it back) */}
      {SHOW_COLLECTION_BLOCKS && (
      <section id="collections-nav" className="container-luxe pb-24 md:pb-32" aria-label="Collections">
        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {[
            { img: tileDenim, eyebrow: "Denim collection", title: "Timeless silhouettes", cta: "Discover denim", href: "/collections/denim" },
            { img: tileSets, eyebrow: "The set collection", title: "Effortless dressing", cta: "Discover sets", href: "/collections/sets" },
          ].map((b, i) => (
            <Reveal key={b.href} variant="image" delay={i * 120}>
              <Link href={b.href} className="group relative block aspect-[4/5] overflow-hidden bg-tile md:aspect-[5/6]">
                <Image src={b.img.src} alt={b.img.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_30%] transition-transform duration-[1800ms] ease-[var(--ease-luxe)] group-hover:scale-[1.035]" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,25,25,0)_55%,rgba(25,25,25,0.45)_100%)] transition-opacity duration-700 group-hover:opacity-80" />
                <span className="absolute inset-x-0 bottom-0 flex flex-col items-center p-8 text-center text-white md:p-12">
                  <span className="eyebrow mb-3 text-white/85">{b.eyebrow}</span>
                  <span className="heading text-[clamp(1.3rem,2.2vw,1.9rem)]">{b.title}</span>
                  <span className="btn btn-ghost-light btn-sm mt-6">{b.cta}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      {/* 7 — The BAGDATLI world */}
      <section className="bg-mist py-24 md:py-32" aria-labelledby="brand-world">
        <div className="container-luxe">
          <div className="mb-12 text-center md:mb-16">
            <p className="eyebrow mb-3 text-bronze">Journal</p>
            <Reveal as="h2" variant="words" id="brand-world" className="heading text-[clamp(1.35rem,calc(1.6vw+0.5rem),2.4rem)]">
              <SplitWords text="The BAGDATLI World" />
            </Reveal>
          </div>
          <ul className="no-scrollbar -mx-(--gutter) flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-(--gutter) px-(--gutter) md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
            {WORLD.map((w, i) => {
              const img = campaignImage(w.slot);
              return (
                <Reveal as="li" key={w.title} delay={i * 90} className="w-[72%] shrink-0 snap-start md:w-auto">
                  <Link href={w.href} className="group block">
                    <div className="img-zoom relative aspect-[4/5] bg-tile">
                      <Image src={img.src} alt={img.alt} fill sizes="(min-width:768px) 25vw, 72vw" className="object-cover lg:object-[50%_22%]" />
                    </div>
                    <p className="heading mt-5 text-[14px] tracking-[0.14em]">{w.title}</p>
                    <span className="mt-2 inline-block text-[11px] uppercase tracking-[0.18em] text-muted transition-colors group-hover:text-espresso">Discover</span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 8 — Brand story */}
      <section className="grid bg-white md:grid-cols-2" aria-labelledby="brand-story">
        <div className="relative aspect-[4/5] md:order-2 md:aspect-auto md:min-h-[680px] lg:h-[clamp(640px,88vh,980px)] lg:min-h-0">
          <Image src={story.src} alt={story.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_45%]" />
        </div>
        <div className="flex items-center bg-mist px-(--gutter) py-20 md:px-[8%] md:py-24">
          <Reveal className="max-w-lg">
            <p className="eyebrow mb-5 text-muted">Our philosophy</p>
            <h2 id="brand-story" className="heading text-[clamp(1.5rem,2.6vw,2.3rem)]">
              True elegance is defined by what endures.
            </h2>
            <p className="mt-7 text-[14.5px] leading-[1.9] text-muted">
              At BAGDATLI, we believe in timeless design, considered details and the quiet confidence of exceptional style. Every piece is selected with an appreciation for simplicity, quality and enduring sophistication.
            </p>
            <p className="mt-4 text-[14.5px] leading-[1.9] text-muted">A style that transcends seasons. An identity that transcends trends.</p>
            <Link href="/about" className="btn btn-outline mt-10">
              Discover our story
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 9 — Newsletter */}
      <section className="bg-white py-24 md:py-32" aria-labelledby="newsletter">
        <div className="container-luxe mx-auto max-w-xl text-center lg:max-w-3xl">
          <Reveal as="h2" variant="words" id="newsletter" className="heading text-[clamp(1.35rem,calc(1.6vw+0.5rem),2.4rem)] lg:whitespace-nowrap">
            <SplitWords text="Enter the world of BAGDATLI." />
          </Reveal>
          <Reveal delay={250}>
            <p className="mx-auto mt-5 max-w-md text-[14px] leading-relaxed text-muted">Discover new collections, exclusive releases and stories from BAGDATLI.</p>
            <div className="mx-auto mt-10 max-w-md text-left">
              <NewsletterForm tone="dark" id="home" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function EditorialCopy({ light = false }: { light?: boolean }) {
  return (
    <>
      <p className={`eyebrow mb-5 ${light ? "text-white/75" : "text-muted"}`}>The BAGDATLI campaign</p>
      <h2 id="editorial" className="heading text-[clamp(1.6rem,3vw,2.6rem)]">
        The art of everyday elegance.
      </h2>
      <p className={`mt-6 text-[14.5px] leading-[1.85] ${light ? "text-white/85" : "text-muted"}`}>
        Designed around timeless silhouettes and considered details, BAGDATLI brings refined simplicity to everyday dressing.
      </p>
      <Link href="/collections/all" className={`btn mt-9 ${light ? "btn-ghost-light" : "btn-outline"}`}>
        Discover the collection
      </Link>
    </>
  );
}
