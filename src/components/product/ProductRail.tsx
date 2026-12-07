"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { ProductCard } from "./ProductCard";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";

/**
 * Editorial product carousel: 4 cards on desktop, ~1.6 on mobile, native
 * scroll-snap (swipe on touch), slim arrows and a progress line.
 */
export function ProductRail({
  products,
  label,
  title,
  eyebrow,
  href,
  cta = "View all",
  id,
}: {
  products: CardProduct[];
  label: string;
  title?: string;
  eyebrow?: string;
  href?: string;
  cta?: string;
  id?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ start: true, end: false, progress: 0, ratio: 1 });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2, progress: max > 0 ? el.scrollLeft / max : 0, ratio: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1 });
  }, []);

  useEffect(() => {
    measure();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step * (window.innerWidth >= 768 ? 2 : 1), behavior: "smooth" });
  };

  const arrows = (
    <div className="hidden items-center gap-2 md:flex">
      <button type="button" onClick={() => scroll(-1)} disabled={state.start} className="flex h-10 w-10 items-center justify-center border border-line text-espresso transition-colors hover:border-espresso disabled:opacity-30" aria-label={`Previous — ${label}`}>
        <ArrowLeft size={15} />
      </button>
      <button type="button" onClick={() => scroll(1)} disabled={state.end} className="flex h-10 w-10 items-center justify-center border border-line text-espresso transition-colors hover:border-espresso disabled:opacity-30" aria-label={`Next — ${label}`}>
        <ArrowRight size={15} />
      </button>
    </div>
  );

  return (
    <div>
      {title && (
        <div className="mb-10 flex items-end justify-between gap-6 md:mb-12">
          <div>
            {eyebrow && <p className="eyebrow mb-3 text-bronze">{eyebrow}</p>}
            <h2 id={id} className="heading text-[clamp(1.35rem,calc(1.6vw+0.5rem),2.4rem)]">
              {title}
            </h2>
          </div>
          <div className="flex items-center gap-8">
            {href && (
              <Link href={href} className="link-underline hidden text-[11px] font-medium uppercase tracking-[0.2em] sm:inline">
                {cta}
              </Link>
            )}
            {arrows}
          </div>
        </div>
      )}
      <div className="relative">
        <ul
          ref={ref}
          onScroll={measure}
          className="no-scrollbar -mx-(--gutter) flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-(--gutter) px-(--gutter) md:gap-5 lg:mx-0 lg:scroll-px-0 lg:px-0"
          aria-label={label}
        >
          {products.map((p) => (
            <li key={p.handle} className="w-[62%] shrink-0 snap-start sm:w-[42%] md:w-[calc((100%-3*1.25rem)/4)]">
              <ProductCard product={p} sizes="(min-width:768px) 25vw, 62vw" />
            </li>
          ))}
        </ul>
        {!title && <div className="mt-6 flex justify-end">{arrows}</div>}
      </div>
      {state.ratio < 1 && (
        <div className="mt-10 h-px w-full bg-line" aria-hidden="true">
          <div className="h-px bg-espresso transition-[margin] duration-300" style={{ width: `${Math.max(12, state.ratio * 100)}%`, marginLeft: `${state.progress * (100 - Math.max(12, state.ratio * 100))}%` }} />
        </div>
      )}
      {href && (
        <div className="mt-8 text-center sm:hidden">
          <Link href={href} className="btn btn-outline btn-sm">
            {cta}
          </Link>
        </div>
      )}
    </div>
  );
}
