import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getProduct, getProducts, getRelated } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { toClientProduct } from "@/lib/commerce/client-product";
import type { Product } from "@/lib/commerce/types";
import { ProductExperience, ProductExperienceFromParams } from "@/components/product/ProductExperience";
import { ProductRail } from "@/components/product/ProductRail";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd, productLd } from "@/lib/seo";
import { SHIPPING, formatMoney } from "@/lib/i18n/markets";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) return { title: "Product not found" };
  const img = p.colors[0]?.images[0];
  return {
    title: p.seo.title,
    description: p.seo.description,
    alternates: { canonical: `/products/${p.handle}` },
    openGraph: {
      type: "website",
      title: `${p.title} | MASAL`,
      description: p.seo.description,
      images: img ? [{ url: img.src, width: img.width, height: img.height, alt: img.alt }] : undefined,
    },
  };
}

export default function ProductPage({ params }: PageProps<"/products/[handle]">) {
  return (
    <Suspense fallback={<div className="container-luxe min-h-[80svh] pt-page" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/products/[handle]">["params"] }) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();
  const { look, similar } = await getRelated(product);
  const client = toClientProduct(product);
  const collectionPath = `/collections/${product.collection}`;
  const collectionName = product.collection === "denim" ? "Jeans" : "Sets";
  const details = <ProductDetails product={product} />;

  return (
    <>
      <div className="container-luxe pt-page">
        <Breadcrumbs
          className="mb-6 md:mb-8"
          items={[
            { name: "Home", path: "/" },
            { name: collectionName, path: collectionPath },
            { name: product.title, path: `/products/${product.handle}` },
          ]}
        />
        <Suspense fallback={<ProductExperience product={client} initialColor={client.colors[0].slug} details={details} />}>
          <ProductExperienceFromParams product={client} details={details} />
        </Suspense>
      </div>

      {look.length > 0 && (
        <section className="container-luxe mt-24 md:mt-36" aria-labelledby="complete-the-look">
          <SectionHeading id="complete-the-look" eyebrow="Styled with" title="Complete the look" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {[product, ...look].slice(0, 3).map((p, i) => (
              <li key={p.handle} className={i === 0 ? "hidden md:block" : ""}>
                <ProductCard product={toCard(p)} />
              </li>
            ))}
            <li className="col-span-2 flex flex-col justify-end border-t border-line pt-6 md:col-span-1 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <p className="font-display text-[1.6rem] leading-tight">One wardrobe, many occasions.</p>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted">Every MASAL piece is designed in the same restrained palette, so it pairs with the rest of the collection.</p>
              <Link href="/collections/all" className="link-underline mt-5 self-start text-[12px] font-medium uppercase tracking-[0.14em]">
                Shop all
              </Link>
            </li>
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-24 pb-28 md:mt-36 md:pb-40" aria-labelledby="you-may-also-like">
          <div className="container-luxe">
            <SectionHeading id="you-may-also-like" eyebrow="More from the collection" title="You may also like" href={collectionPath} cta={`All ${collectionName.toLowerCase()}`} />
            <ProductRail products={similar.map(toCard)} label="You may also like" />
          </div>
        </section>
      )}
      <JsonLd data={productLd(product)} />
    </>
  );
}

function Acc({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-line" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[12px] font-medium uppercase tracking-[0.14em] text-espresso [&::-webkit-details-marker]:hidden">
        {title}
        <span className="relative h-3 w-3" aria-hidden="true">
          <span className="absolute left-0 top-1/2 h-px w-3 bg-espresso" />
          <span className="absolute left-1/2 top-0 h-3 w-px bg-espresso transition-transform duration-300 group-open:scale-y-0" />
        </span>
      </summary>
      <div className="pb-6 text-[13.5px] leading-[1.8] text-muted">{children}</div>
    </details>
  );
}

function ProductDetails({ product }: { product: Product }) {
  return (
    <div className="mt-4">
      <Acc title="Description" open>
        <p>{product.description}</p>
        {product.highlights.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {product.highlights.map((h) => (
              <li key={h} className="flex gap-3">
                <span className="mt-[0.8em] h-px w-3 shrink-0 bg-taupe" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </Acc>
      <Acc title="Material & composition">
        <p>{product.composition}</p>
      </Acc>
      <Acc title="Fit">
        <ul className="space-y-1.5">
          {product.fit.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="mt-3">
          See the{" "}
          <Link href="/size-guide" className="link-underline text-espresso">
            size guide
          </Link>{" "}
          for measurements.
        </p>
      </Acc>
      <Acc title="Care">
        <ul className="space-y-1.5">
          {product.care.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Acc>
      <Acc title="Shipping & returns">
        <ul className="space-y-1.5">
          {Object.values(SHIPPING).map((s) => (
            <li key={s.label}>
              {s.label}: {formatMoney(s.standard)} · {s.days}
              {s.freeFrom !== null && ` · complimentary over ${formatMoney(s.freeFrom)}`}
            </li>
          ))}
        </ul>
        <p className="mt-3">
          Returns accepted within 30 days of delivery for unworn items with tags attached.{" "}
          <Link href="/shipping" className="link-underline text-espresso">
            Shipping
          </Link>{" "}
          ·{" "}
          <Link href="/returns" className="link-underline text-espresso">
            Returns
          </Link>
        </p>
      </Acc>
      <Acc title="Reviews">
        <p>There are no reviews for this piece yet.</p>
        <p className="mt-2">Reviews are published only from verified purchases. Bought this piece? You will be invited to share your thoughts after delivery.</p>
      </Acc>
    </div>
  );
}
