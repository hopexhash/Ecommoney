"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { Price } from "@/components/ui/Price";
import { useBag } from "@/components/store/store";
import { PlusIcon, CloseIcon } from "@/components/ui/Icons";

export function ProductCard({ product, priority = false, sizes = "(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw", initialColor }: { product: CardProduct; priority?: boolean; sizes?: string; initialColor?: string }) {
  const [colorSlug, setColorSlug] = useState(initialColor ?? product.colors[0]?.slug);
  const [quick, setQuick] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const { add } = useBag();
  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const href = `/products/${product.handle}${colorSlug !== product.colors[0]?.slug ? `?color=${colorSlug}` : ""}`;
  const name = product.title.replace(/^MASAL\s+/, "");
  const variantsForColor = product.variants.filter((v) => v.color === color.slug);
  const soldOut = variantsForColor.every((v) => !v.available);

  function quickAdd(size: string) {
    const v = variantsForColor.find((x) => x.size === size);
    if (!v || !v.available) return;
    add({ variantId: v.id, handle: product.handle, title: product.title, color: color.slug, colorName: color.name, size, price: v.price, image: color.front, maxQuantity: v.qty });
    setAdded(size);
    setTimeout(() => {
      setAdded(null);
      setQuick(false);
    }, 1400);
  }

  return (
    <article className="group/card relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EDE9E2]">
        <Link href={href} className="absolute inset-0 block" aria-label={`${name}, ${color.name}`}>
          <Image
            src={color.front}
            alt={color.frontAlt}
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            className={`object-cover transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-luxe)] group-hover/card:scale-[1.03] ${color.hover ? "group-hover/card:opacity-0" : ""}`}
          />
          {color.hover && (
            <Image
              src={color.hover}
              alt=""
              aria-hidden="true"
              fill
              sizes={sizes}
              className="scale-[1.03] object-cover opacity-0 transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-luxe)] group-hover/card:scale-100 group-hover/card:opacity-100"
            />
          )}
        </Link>
        {(product.isNew || soldOut) && (
          <span className="eyebrow pointer-events-none absolute left-3 top-3 bg-ivory/90 px-2.5 py-1.5 text-[9.5px] text-espresso">
            {soldOut ? "Sold out" : "New"}
          </span>
        )}

        {/* quick add */}
        {!soldOut && (
          <>
            <button
              type="button"
              onClick={() => setQuick((v) => !v)}
              className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/95 text-espresso shadow-sm transition-opacity md:opacity-0 md:group-hover/card:opacity-100 md:focus-visible:opacity-100"
              aria-label={quick ? "Close quick add" : `Quick add ${name}`}
              aria-expanded={quick}
            >
              {quick ? <CloseIcon size={15} /> : <PlusIcon size={16} />}
            </button>
            <div
              className={`absolute inset-x-3 bottom-14 bg-ivory/95 p-3 backdrop-blur-sm transition-all duration-500 ease-[var(--ease-luxe)] ${
                quick ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
              }`}
              role="group"
              aria-label="Select a size to add to bag"
            >
              <p className="eyebrow mb-2 text-[9px] text-muted">{added ? "Added to bag" : "Quick add — select size"}</p>
              <div className="flex flex-wrap gap-1">
                {product.sizes.map((s) => {
                  const v = variantsForColor.find((x) => x.size === s);
                  const ok = !!v?.available;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!ok}
                      onClick={() => quickAdd(s)}
                      className={`h-8 min-w-9 border px-2 text-[11.5px] transition-colors ${
                        added === s ? "border-espresso bg-espresso text-ivory" : "border-line hover:border-espresso"
                      } disabled:cursor-not-allowed disabled:text-taupe disabled:line-through`}
                      aria-label={`Add size ${s}${ok ? "" : " (sold out)"}`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-[13.5px] leading-snug">
            <Link href={href} className="hover:underline hover:underline-offset-4">{name}</Link>
          </h3>
          <p className="mt-0.5 text-[12.5px] text-muted">{product.subtitle}</p>
        </div>
        <Price amount={product.price} compareAt={product.compareAt} className="shrink-0 text-[13.5px]" />
      </div>
      {product.colors.length > 1 && (
        <ul className="mt-3 flex items-center gap-2" aria-label="Available colours">
          {product.colors.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => setColorSlug(c.slug)}
                onMouseEnter={() => setColorSlug(c.slug)}
                className={`block h-4 w-4 rounded-full border transition-shadow ${c.slug === color.slug ? "border-espresso shadow-[0_0_0_2px_var(--color-ivory),0_0_0_3px_var(--color-espresso)]" : "border-line-strong"}`}
                style={{ background: c.swatch }}
                aria-label={`${c.name}${c.slug === color.slug ? " (selected)" : ""}`}
                aria-pressed={c.slug === color.slug}
                title={c.name}
              />
            </li>
          ))}
          <li className="ml-1 text-[11.5px] text-muted">{product.colors.length} colours</li>
        </ul>
      )}
    </article>
  );
}
