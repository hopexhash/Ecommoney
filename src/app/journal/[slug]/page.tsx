import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ARTICLES } from "@/data/journal";
import { getProducts } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd, absUrl } from "@/lib/seo";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: a.seo.title,
    description: a.seo.description,
    alternates: { canonical: `/journal/${a.slug}` },
    openGraph: { type: "article", publishedTime: a.date, title: a.title, description: a.seo.description, images: [{ url: a.image.src, alt: a.image.alt }] },
  };
}

const fmt = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export default function ArticlePage({ params }: PageProps<"/journal/[slug]">) {
  return (
    <Suspense fallback={<div className="pt-page min-h-[80svh]" />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  const products = await getProducts();
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 2);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    dateModified: a.date,
    image: absUrl(a.image.src),
    mainEntityOfPage: absUrl(`/journal/${a.slug}`),
    author: { "@type": "Organization", name: "BAGDATLI" },
    publisher: { "@type": "Organization", name: "BAGDATLI", logo: { "@type": "ImageObject", url: absUrl("/brand/bagdatli-lockup-dark.png") } },
  };

  return (
    <article className="pt-page pb-28 md:pb-40">
      <header className="container-luxe max-w-4xl text-center">
        <Breadcrumbs className="mb-10 flex justify-center" items={[{ name: "Home", path: "/" }, { name: "Journal", path: "/journal" }, { name: a.title, path: `/journal/${a.slug}` }]} />
        <p className="eyebrow text-muted">{a.category} · {a.readingTime} min read</p>
        <h1 className="heading mt-5 text-[clamp(1.6rem,3.2vw,2.6rem)]">{a.title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-relaxed text-muted">{a.excerpt}</p>
        <p className="mt-6 text-[12px] text-muted"><time dateTime={a.date}>{fmt(a.date)}</time></p>
      </header>
      <div className="container-luxe mt-14 md:mt-20">
        <div className="relative aspect-[16/9] bg-mist">
          <Image src={a.image.src} alt={a.image.alt} fill preload sizes="100vw" className="object-cover lg:object-[50%_30%]" />
        </div>
      </div>
      <div className="container-luxe mt-14 md:mt-20">
        <div className="prose-luxe mx-auto max-w-[680px]">
          {a.body.map((b, i) => {
            switch (b.type) {
              case "p":
                return <p key={i}>{b.text}</p>;
              case "h2":
                return <h2 key={i}>{b.text}</h2>;
              case "list":
                return <ul key={i}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>;
              case "quote":
                return <blockquote key={i} className="font-display my-12 border-l border-taupe pl-6 text-[1.7rem] leading-snug">{b.text}</blockquote>;
              case "products": {
                const ps = b.handles.map((h) => products.find((p) => p.handle === h)).filter((p) => !!p);
                return (
                  <ul key={i} className="not-prose my-12 grid grid-cols-2 gap-4">
                    {ps.map((p) => <li key={p.handle}><ProductCard product={toCard(p)} sizes="(min-width:768px) 340px, 50vw" /></li>)}
                  </ul>
                );
              }
            }
          })}
        </div>
      </div>
      {more.length > 0 && (
        <aside className="container-luxe mt-24 border-t border-line pt-16" aria-labelledby="more-journal">
          <h2 id="more-journal" className="heading mb-10 text-[1.4rem]">More from the journal</h2>
          <ul className="grid gap-10 md:grid-cols-2">
            {more.map((m) => (
              <li key={m.slug}>
                <Link href={`/journal/${m.slug}`} className="group grid grid-cols-[140px_1fr] items-center gap-6">
                  <div className="relative aspect-square bg-mist"><Image src={m.image.src} alt="" fill sizes="140px" className="object-cover" /></div>
                  <div>
                    <p className="eyebrow text-muted">{m.category}</p>
                    <p className="font-display mt-2 text-[1.5rem] leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{m.title}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <JsonLd data={ld} />
    </article>
  );
}
