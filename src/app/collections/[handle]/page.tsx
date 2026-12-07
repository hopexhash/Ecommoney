import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCollection, getCollectionProducts, getCollections } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { CollectionView, CollectionViewFromParams } from "@/components/collection/CollectionView";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd, itemListLd } from "@/lib/seo";
import { Reveal } from "@/components/ui/Reveal";

export async function generateStaticParams() {
  const cols = await getCollections();
  return cols.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const c = await getCollection(handle);
  if (!c) return {};
  return {
    title: c.seo.title,
    description: c.seo.description,
    alternates: { canonical: `/collections/${c.handle}` },
    openGraph: { title: `${c.title} | MASAL`, description: c.seo.description, images: [{ url: c.image.src, width: c.image.width, height: c.image.height, alt: c.image.alt }] },
  };
}

export default function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  return (
    <Suspense fallback={<CollectionSkeleton />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: { params: PageProps<"/collections/[handle]">["params"] }) {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) notFound();
  const products = await getCollectionProducts(handle);
  const cards = products.map(toCard);

  return (
    <>
      <section className="relative h-[62svh] min-h-[440px] overflow-hidden bg-espresso text-ivory md:h-[70svh]" aria-labelledby="collection-title">
        <Image src={collection.image.src} alt={collection.image.alt} fill preload sizes="100vw" className="hero-drift object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,21,21,0.45)_0%,rgba(21,21,21,0.05)_35%,rgba(21,21,21,0.55)_100%)]" />
        <div className="container-luxe relative flex h-full flex-col justify-end pb-12 md:pb-16">
          <Breadcrumbs tone="light" className="mb-6" items={[{ name: "Home", path: "/" }, { name: collection.title, path: `/collections/${collection.handle}` }]} />
          <p className="eyebrow rise mb-4 text-ivory/80">{collection.eyebrow}</p>
          <h1 id="collection-title" className="font-display rise text-[clamp(2.8rem,6.4vw,6.4rem)]" style={{ animationDelay: "120ms" }}>
            {collection.title}
          </h1>
          <p className="rise mt-5 max-w-xl text-[15.5px] text-ivory/85" style={{ animationDelay: "240ms" }}>{collection.description}</p>
        </div>
      </section>

      <section className="container-luxe pb-24 pt-12 md:pb-36 md:pt-16">
        <Reveal className="mb-12 max-w-3xl md:mb-16">
          <p className="text-[15.5px] leading-[1.9] text-muted">{collection.longDescription}</p>
        </Reveal>
        <Suspense fallback={<CollectionView products={cards} />}>
          <CollectionViewFromParams products={cards} />
        </Suspense>
      </section>
      <JsonLd data={itemListLd(products, `/collections/${collection.handle}`)} />
    </>
  );
}

function GridSkeleton() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] animate-pulse bg-cream" />
          <div className="mt-4 h-3 w-2/3 bg-cream" />
        </li>
      ))}
    </ul>
  );
}

function CollectionSkeleton() {
  return (
    <>
      <div className="h-[62svh] min-h-[440px] bg-espresso md:h-[70svh]" />
      <div className="container-luxe py-16">
        <GridSkeleton />
      </div>
    </>
  );
}
