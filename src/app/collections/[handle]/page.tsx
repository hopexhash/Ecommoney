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
import { SplitWords } from "@/components/ui/SplitWords";
import { COLLECTION_BANNER, campaignImage } from "@/lib/campaign";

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
    openGraph: (() => {
      const img = campaignImage(COLLECTION_BANNER[c.handle] ?? "heroMobile");
      return { title: `${c.title} | BAGDATLI`, description: c.seo.description, images: [{ url: img.src, width: img.width, height: img.height, alt: img.alt }] };
    })(),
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
  const banner = campaignImage(COLLECTION_BANNER[collection.handle] ?? "heroMobile");

  return (
    <>
      <section className="mt-[calc(var(--announce-h)+var(--header-h))] grid bg-mist md:min-h-[min(72svh,720px)] md:grid-cols-2 lg:min-h-[clamp(360px,46vh,540px)]" aria-labelledby="collection-title">
        <div className="enter-image relative aspect-[4/5] overflow-hidden md:order-2 md:aspect-auto">
          <Image src={banner.src} alt={banner.alt} fill preload sizes="(min-width:768px) 50vw, 100vw" className="hero-drift object-cover object-[50%_10%] lg:object-[50%_14%]" />
        </div>
        <div className="flex flex-col items-center justify-center px-(--gutter) py-14 text-center md:px-[8%] md:py-20 lg:py-14">
          <Breadcrumbs className="mb-10 flex justify-center" items={[{ name: "Home", path: "/" }, { name: collection.title, path: `/collections/${collection.handle}` }]} />
          <p className="eyebrow rise mb-5 text-bronze">{collection.eyebrow}</p>
          <h1 id="collection-title" className="heading words-in max-w-[18ch] text-[clamp(1.7rem,3.2vw,2.8rem)] lg:text-[clamp(1.5rem,2.2vw,2.4rem)]" style={{ "--words-delay": "160ms" } as React.CSSProperties}>
            <SplitWords text={collection.title} />
          </h1>
          <p className="rise mt-6 max-w-md text-[14.5px] leading-relaxed text-muted" style={{ "--d": "380ms" } as React.CSSProperties}>
            {collection.description}
          </p>
          <Reveal className="mt-8 hidden max-w-md 2xl:block">
            <p className="text-[13px] leading-[1.85] text-muted">{collection.longDescription}</p>
          </Reveal>
        </div>
      </section>

      <section className="container-luxe pb-24 pt-8 md:pb-32 md:pt-12">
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
          <div className="aspect-[4/5] animate-pulse bg-mist" />
          <div className="mt-4 h-3 w-2/3 bg-mist" />
        </li>
      ))}
    </ul>
  );
}

function CollectionSkeleton() {
  return (
    <>
      <div className="mt-[calc(var(--announce-h)+var(--header-h))] h-[62svh] min-h-[440px] bg-mist" />
      <div className="container-luxe py-16">
        <GridSkeleton />
      </div>
    </>
  );
}
