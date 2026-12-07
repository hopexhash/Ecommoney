"use client";

import { useRef } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { ProductCard } from "./ProductCard";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";

/** Horizontally scrolling, snap-aligned product rail with arrow controls. */
export function ProductRail({ products, label }: { products: CardProduct[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div className="mb-6 hidden justify-end gap-2 md:flex">
        <button type="button" onClick={() => scroll(-1)} className="flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-espresso" aria-label={`Previous — ${label}`}>
          <ArrowLeft size={16} />
        </button>
        <button type="button" onClick={() => scroll(1)} className="flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-espresso" aria-label={`Next — ${label}`}>
          <ArrowRight size={16} />
        </button>
      </div>
      <ul ref={ref} className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] md:gap-6" aria-label={label}>
        {products.map((p) => (
          <li key={p.handle} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[31vw] lg:w-[23vw] 3xl:w-[19vw]">
            <ProductCard product={p} sizes="(min-width:1024px) 23vw, (min-width:768px) 31vw, 72vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}
