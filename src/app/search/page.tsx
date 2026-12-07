import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getProducts, summarize } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { searchProducts } from "@/lib/search";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = { title: "Search", description: "Search the BAGDATLI collection.", alternates: { canonical: "/search" }, robots: { index: false, follow: true } };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <section className="container-luxe pt-page min-h-[70svh] pb-28 md:pb-40">
      <h1 className="sr-only">Search the collection</h1>
      <Suspense fallback={<SearchForm />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

function SearchForm({ q = "" }: { q?: string }) {
  return (
    <form action="/search" role="search" className="mb-14 max-w-2xl">
      <label htmlFor="search-q" className="eyebrow mb-4 block text-muted">Search</label>
      <div className="flex items-end border-b border-espresso">
        <input id="search-q" name="q" type="search" defaultValue={q} placeholder="Jeans, sets, colours…" className="font-display h-16 w-full bg-transparent text-[clamp(1.8rem,3.4vw,2.8rem)] placeholder:text-stone focus:outline-none" />
        <button type="submit" className="label pb-5 pl-4">Search</button>
      </div>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const products = await getProducts();
  const hits = q ? searchProducts(products.map(summarize), q) : [];
  const found = hits.map((h) => products.find((p) => p.handle === h.handle)!).filter(Boolean);
  return (
    <>
      <SearchForm q={q} />
      {q && (
        <p className="mb-10 text-[13px] text-muted" role="status">
          {found.length ? `${found.length} result${found.length === 1 ? "" : "s"} for “${q}”` : `No results for “${q}”.`}
        </p>
      )}
      {found.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {found.map((p) => (
            <li key={p.handle}><ProductCard product={toCard(p)} /></li>
          ))}
        </ul>
      ) : (
        <div>
          <p className="label mb-5">Popular</p>
          <ul className="flex flex-wrap gap-3">
            {[
              ["Shop all", "/collections/all"],
              ["Jeans", "/collections/denim"],
              ["Sets", "/collections/sets"],
              ["New arrivals", "/collections/new-arrivals"],
            ].map(([l, h]) => (
              <li key={h}><Link href={h} className="btn btn-outline">{l}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
