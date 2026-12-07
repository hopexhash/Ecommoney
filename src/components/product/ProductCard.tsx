"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { Price } from "@/components/ui/Price";
import { useBag } from "@/components/store/store";
import { PlusIcon, CloseIcon } from "@/components/ui/Icons";

/**
 * Editorial product card: the image dominates; text is small and quiet.
 * Desktop hover steps through the product photos (on-model first) as the
 * pointer moves across the image, and reveals quick add.
 */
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
  const onSale = product.compareAt && product.compareAt > product.price;
  const gallery = color.gallery?.length ? color.gallery : [color.front, ...(color.hover ? [color.hover] : [])];
  const [shown, setShown] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);

  /** Maps the pointer's horizontal position to one of the hover photos (index ≥ 1). */
  function scrub(e: React.PointerEvent<HTMLElement>) {
    const n = gallery.length - 1;
    if (n < 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width));
    setShown(1 + Math.floor(x * n));
  }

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
    <article className="group/card relative" onMouseLeave={() => setQuick(false)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-tile">
        <Link
          href={href}
          className="absolute inset-0 block"
          aria-label={`${name}, ${color.name}`}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            setArmed(true);
            scrub(e);
          }}
          onPointerMove={(e) => e.pointerType === "mouse" && scrub(e)}
          onPointerLeave={() => setShown(null)}
        >
          <Image
            src={color.front}
            alt={color.frontAlt}
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            className={`object-cover transition-[opacity,transform,scale] duration-[700ms] ease-[var(--ease-luxe)] ${shown !== null ? "opacity-0" : "opacity-100"} ${gallery.length < 2 ? "group-hover/card:scale-[1.03]" : ""}`}
          />
          {/* Desktop hover scrub: moving across the image steps through the product's photos
              (on-model first). Extra photos load on first hover only. */}
          {gallery.slice(1).map((src, i) =>
            i === 0 || armed ? (
              <Image
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                fill
                sizes={sizes}
                loading={armed ? "eager" : "lazy"}
                className={`hidden object-cover transition-opacity duration-[450ms] ease-[var(--ease-luxe)] md:block ${shown === i + 1 ? "opacity-100" : "opacity-0"}`}
              />
            ) : null,
          )}
        </Link>
        {shown !== null && gallery.length > 2 && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[1] hidden gap-1 md:flex" aria-hidden="true">
            {gallery.slice(1).map((src, i) => (
              <span key={src} className={`h-[2px] flex-1 transition-colors duration-300 ${shown === i + 1 ? "bg-espresso/80" : "bg-espresso/15"}`} />
            ))}
          </div>
        )}

        {(product.isNew || soldOut || onSale) && (
          <span className="pointer-events-none absolute left-3 top-3 text-[9.5px] transition-opacity duration-300 md:group-hover/card:opacity-0 font-medium uppercase tracking-[0.18em] text-espresso">
            {soldOut ? "Sold out" : onSale ? `−${Math.round((1 - product.price / product.compareAt!) * 100)}%` : "New"}
          </span>
        )}

        {/* Quick add — desktop: bar on hover; mobile: + button */}
        {!soldOut && (
          <>
            <button
              type="button"
              onClick={() => setQuick((v) => !v)}
              className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-white/95 text-espresso md:hidden"
              aria-label={quick ? "Close quick add" : `Quick add ${name}`}
              aria-expanded={quick}
            >
              {quick ? <CloseIcon size={15} /> : <PlusIcon size={16} />}
            </button>
            <div
              className={`absolute inset-x-0 bottom-0 bg-white/95 backdrop-blur-sm transition-[transform,translate,opacity] duration-500 ease-[var(--ease-luxe)] md:translate-y-full md:opacity-0 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100 ${
                quick ? "max-md:translate-y-0 max-md:opacity-100" : "max-md:pointer-events-none max-md:translate-y-full max-md:opacity-0"
              }`}
              role="group"
              aria-label="Select a size to add to bag"
            >
              <p className="pt-3 text-center text-[9.5px] font-medium uppercase tracking-[0.2em] text-muted">{added ? "Added to bag" : "Quick add"}</p>
              <div className="flex flex-wrap justify-center gap-x-1 px-2 pb-3 pt-1.5">
                {product.sizes.map((s) => {
                  const v = variantsForColor.find((x) => x.size === s);
                  const ok = !!v?.available;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!ok}
                      onClick={() => quickAdd(s)}
                      className={`h-8 min-w-8 px-1.5 text-[11.5px] tabular-nums transition-colors ${
                        added === s ? "bg-espresso text-ivory" : "text-espresso hover:underline hover:underline-offset-4"
                      } disabled:cursor-not-allowed disabled:text-stone disabled:line-through`}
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

      <div className="mt-4 text-center">
        <p className="hidden text-[9.5px] font-medium uppercase tracking-[0.2em] text-bronze md:block 3xl:text-[10.5px]">{product.subtitle.split("·")[0].trim()}</p>
        <h3 className="text-[12px] font-medium uppercase leading-snug tracking-[0.12em] md:mt-1.5 md:text-[11.5px] md:tracking-[0.14em] 3xl:text-[13px]">
          <Link href={href} className="hover:opacity-60">
            {name}
          </Link>
        </h3>
        <Price amount={product.price} compareAt={product.compareAt} className="mt-1 block text-[12.5px] tracking-[0.06em] text-muted md:text-[12px] 3xl:text-[13.5px]" />
      </div>
      {product.colors.length > 1 && (
        <ul className="mt-2.5 flex items-center justify-center gap-1.5" aria-label="Available colours">
          {product.colors.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => setColorSlug(c.slug)}
                onMouseEnter={() => setColorSlug(c.slug)}
                className={`flex h-6 w-6 items-center justify-center rounded-full ${c.slug === color.slug ? "ring-1 ring-espresso/60" : ""}`}
                aria-label={`${c.name}${c.slug === color.slug ? " (selected)" : ""}`}
                aria-pressed={c.slug === color.slug}
                title={c.name}
              >
                <span className="block h-3 w-3 rounded-full border border-black/10" style={{ background: c.swatch }} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
