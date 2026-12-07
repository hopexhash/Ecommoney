"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProductSummary } from "@/lib/commerce";
import { searchProducts } from "@/lib/search";
import { useUI } from "@/components/store/store";
import { CloseIcon, SearchIcon, ArrowRight } from "@/components/ui/Icons";
import { Price } from "@/components/ui/Price";

const SUGGESTIONS = ["Straight denim", "Wide leg", "Zip hoodie set", "Knit", "Ecru", "Espresso"];

export function SearchOverlay({ products }: { products: ProductSummary[] }) {
  const { searchOpen, setSearchOpen } = useUI();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const results = useMemo(() => (q.trim() ? searchProducts(products, q).slice(0, 6) : []), [q, products]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => input.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${searchOpen ? "pointer-events-auto" : "pointer-events-none"}`} inert={!searchOpen} aria-hidden={!searchOpen}>
      <div className={`absolute inset-0 bg-ink/30 transition-opacity duration-500 ${searchOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setSearchOpen(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className={`absolute inset-x-0 top-0 bg-white transition-transform duration-700 ease-[var(--ease-drawer)] ${searchOpen ? "translate-y-0" : "-translate-y-full"}`}
      >
        <div className={`container-luxe py-6 transition-[opacity,translate] duration-700 ease-[var(--ease-expo)] md:py-10 ${searchOpen ? "translate-y-0 opacity-100 delay-200" : "-translate-y-2 opacity-0"}`}>
          <form
            role="search"
            className="flex items-center gap-4 border-b border-espresso pb-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              setSearchOpen(false);
              router.push(`/search?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <SearchIcon size={22} />
            <label htmlFor="site-search" className="sr-only">Search BAGDATLI</label>
            <input
              ref={input}
              id="site-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search jeans, sets, colours…"
              autoComplete="off"
              className="w-full bg-transparent font-serif text-[clamp(1.6rem,3.2vw,2.6rem)] font-light placeholder:text-bronze focus:outline-none"
            />
            <button type="button" aria-label="Close search" className="p-2" onClick={() => setSearchOpen(false)}>
              <CloseIcon />
            </button>
          </form>
          {!q && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="eyebrow mr-2 text-muted">Suggested</span>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => setQ(s)} className="border border-line px-4 py-2 text-[13px] transition-colors hover:border-espresso">
                  {s}
                </button>
              ))}
            </div>
          )}
          {q && (
            <div className="mt-8">
              {results.length ? (
                <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
                  {results.map((p) => (
                    <li key={p.handle}>
                      <Link href={`/products/${p.handle}`} onClick={() => setSearchOpen(false)} className="group block">
                        <div className="img-zoom relative aspect-[4/5] bg-mist">
                          <Image src={p.colors[0].image} alt="" fill sizes="(min-width:1024px) 15vw, 45vw" className="object-cover" />
                        </div>
                        <p className="mt-3 text-[13px] leading-snug">{p.title.replace("BAGDATLI ", "")}</p>
                        <Price amount={p.price} className="text-[13px] text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No pieces match “{q}”. Try “denim”, “set” or a colour.</p>
              )}
              <button
                type="button"
                className="label link-underline mt-8 inline-flex items-center gap-2"
                onClick={() => {
                  setSearchOpen(false);
                  router.push(`/search?q=${encodeURIComponent(q.trim())}`);
                }}
              >
                View all results <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
