"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { Price } from "@/components/ui/Price";

/**
 * Editorial product card: the image dominates; text is small and quiet.
 * Desktop hover steps through the product photos (on-model first) as the
 * pointer moves across the image.
 */
export function ProductCard({ product, priority = false, sizes = "(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw", initialColor }: { product: CardProduct; priority?: boolean; sizes?: string; initialColor?: string }) {
  const [colorSlug, setColorSlug] = useState(initialColor ?? product.colors[0]?.slug);
  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const href = `/products/${product.handle}${colorSlug !== product.colors[0]?.slug ? `?color=${colorSlug}` : ""}`;
  const name = product.title.replace(/^BAGDATLI\s+/, "");
  const variantsForColor = product.variants.filter((v) => v.color === color.slug);
  const soldOut = variantsForColor.every((v) => !v.available);
  const onSale = product.compareAt && product.compareAt > product.price;
  const gallery = color.gallery?.length ? color.gallery : [color.front, ...(color.hover ? [color.hover] : [])];
  const [shown, setShown] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);
  // "touch": a finger is holding the photo — only the second photo is shown, cross-faded over the first.
  const [touch, setTouch] = useState(false);
  const touchTimer = useRef<number | undefined>(undefined);
  const touchStart = useRef<number | null>(null);
  const held = useRef(false);
  const downAt = useRef<{ x: number; y: number } | null>(null);
  function endTouch() {
    window.clearTimeout(touchTimer.current);
    downAt.current = null;
    // Held long enough to show the photos: swallow the click that follows.
    held.current = touchStart.current !== null;
    touchStart.current = null;
    setShown(null);
  }

  /** Maps the pointer's horizontal position to one of the hover photos (index ≥ 1). */
  function scrub(e: React.PointerEvent<HTMLElement>) {
    const n = gallery.length - 1;
    if (n < 1) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width));
    setShown(1 + Math.floor(x * n));
  }

  return (
    <article className="group/card relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-tile">
        <Link
          href={href}
          className="absolute inset-0 block select-none [-webkit-touch-callout:none] transition-[scale] duration-[1200ms] ease-[var(--ease-expo)] md:group-hover/card:scale-[1.03]"
          aria-label={`${name}, ${color.name}`}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            setTouch(false);
            setArmed(true);
            scrub(e);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") return scrub(e);
            // A finger that starts moving before the hold registers is scrolling: never flash the photo.
            const d = downAt.current;
            if (e.pointerType === "touch" && d && touchStart.current === null && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
              window.clearTimeout(touchTimer.current);
              downAt.current = null;
            }
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && setShown(null)}
          // Touch: holding a finger on the photo cross-fades to the second photo
          // (no stepping through the others); lifting fades back. A quick tap
          // still opens the product; scrolling cancels it.
          onPointerDown={(e) => {
            if (e.pointerType !== "touch" || gallery.length < 2) return;
            setTouch(true);
            const x = e.clientX;
            downAt.current = { x, y: e.clientY };
            touchTimer.current = window.setTimeout(() => {
              touchStart.current = x;
              setShown(1);
            }, 160);
          }}
          onPointerUp={() => endTouch()}
          onPointerCancel={() => endTouch()}
          onClick={(e) => {
            // A hold that showed other photos ends without opening the product.
            if (held.current) {
              e.preventDefault();
              held.current = false;
            }
          }}
          onContextMenu={(e) => shown !== null && e.preventDefault()}
        >
          <Image
            src={color.front}
            alt={color.frontAlt}
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            className={`object-cover transition-[opacity,transform,scale] duration-[700ms] ease-[var(--ease-luxe)] ${shown !== null && !touch ? "opacity-0" : "opacity-100"}`}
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
                className={`object-cover transition-opacity ${touch ? "duration-[550ms] ease-in-out" : "duration-[450ms] ease-[var(--ease-luxe)]"} ${shown === i + 1 ? "opacity-100" : "opacity-0"}`}
              />
            ) : null,
          )}
        </Link>
        {shown !== null && !touch && gallery.length > 2 && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[1] flex gap-1" aria-hidden="true">
            {gallery.slice(1).map((src, i) => (
              <span key={src} className={`h-[2px] flex-1 transition-colors duration-300 ${shown === i + 1 ? "bg-espresso/80" : "bg-espresso/15"}`} />
            ))}
          </div>
        )}

        {(product.isNew || soldOut || onSale) && (
          <span className={`pointer-events-none absolute left-3 top-3 text-[9.5px] transition-opacity duration-300 md:group-hover/card:opacity-0 ${shown !== null ? "opacity-0" : ""} font-medium uppercase tracking-[0.18em] text-espresso`}>
            {soldOut ? "Sold out" : onSale ? `−${Math.round((1 - product.price / product.compareAt!) * 100)}%` : "New"}
          </span>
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
                className={`flex h-6 w-6 items-center justify-center rounded-full ${c.slug === color.slug ? "ring-1 ring-inset ring-espresso/60" : ""}`}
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
