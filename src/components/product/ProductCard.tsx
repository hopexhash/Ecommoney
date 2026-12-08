"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  // Touch screens: while a finger rests on the photo (holding, or holding and
  // swiping the page) the second photo fades in over the first; lifting the
  // finger fades it back. A quick tap still opens the product.
  const [held, setHeld] = useState(false);
  const holdTimer = useRef<number | undefined>(undefined);
  const heldSince = useRef(0);
  const swallowClick = useRef(false);
  function release() {
    window.clearTimeout(holdTimer.current);
    setHeld(false);
  }
  // Safety net: however the touch ends (even if Safari takes the gesture over),
  // the photo always returns, so the next hold starts from a clean state.
  useEffect(() => {
    if (!held) return;
    const end = () => {
      window.clearTimeout(holdTimer.current);
      setHeld(false);
    };
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("touchcancel", end, { passive: true });
    window.addEventListener("blur", end);
    return () => {
      window.removeEventListener("touchend", end);
      window.removeEventListener("touchcancel", end);
      window.removeEventListener("blur", end);
    };
  }, [held]);

  /** Maps the pointer's horizontal position to one of the hover photos (index ≥ 1). */
  function scrub(e: React.PointerEvent<HTMLElement>) {
    // Touch screens use the hold reveal (.card-alt) instead.
    if (!window.matchMedia("(hover: hover)").matches) return;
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
          data-held={held || undefined}
          // Touch events (not pointer events): they keep firing while the
          // page scrolls under the finger, so the photo stays until release.
          onTouchStart={() => {
            if (gallery.length < 2) return;
            swallowClick.current = false;
            window.clearTimeout(holdTimer.current);
            holdTimer.current = window.setTimeout(() => {
              heldSince.current = Date.now();
              setHeld(true);
            }, 110);
          }}
          onTouchEnd={() => {
            // A long hold was for looking, not for opening the product.
            if (held && Date.now() - heldSince.current > 150) swallowClick.current = true;
            release();
          }}
          onTouchCancel={release}
          onClick={(e) => {
            if (swallowClick.current) {
              e.preventDefault();
              swallowClick.current = false;
            }
          }}
          onContextMenu={(e) => held && e.preventDefault()}
          draggable={false}
          className="card-media absolute inset-0 block select-none [-webkit-touch-callout:none] [-webkit-user-drag:none] transition-[scale] duration-[1200ms] ease-[var(--ease-expo)] md:group-hover/card:scale-[1.03]"
          aria-label={`${name}, ${color.name}`}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse" || !window.matchMedia("(hover: hover)").matches) return;
            setArmed(true);
            scrub(e);
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") scrub(e);
          }}
          onPointerLeave={(e) => e.pointerType === "mouse" && setShown(null)}
        >
          <Image
            src={color.front}
            alt={color.frontAlt}
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            draggable={false}
            className={`object-cover transition-[opacity,transform,scale] duration-[700ms] ease-[var(--ease-luxe)] ${shown !== null ? "opacity-0" : "opacity-100"}`}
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
                // The second photo always loads with the card (low priority), so a
                // hold on a phone never reveals an empty frame.
                loading={armed || i === 0 ? "eager" : "lazy"}
                fetchPriority={armed ? "auto" : "low"}
                draggable={false}
                className={`object-cover transition-opacity duration-[450ms] ease-[var(--ease-luxe)] ${i === 0 ? "card-alt" : ""} ${shown === i + 1 ? "opacity-100" : "opacity-0"}`}
              />
            ) : null,
          )}
        </Link>
        {shown !== null && gallery.length > 2 && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[1] flex gap-1" aria-hidden="true">
            {gallery.slice(1).map((src, i) => (
              <span key={src} className={`h-[2px] flex-1 transition-colors duration-300 ${shown === i + 1 ? "bg-espresso/80" : "bg-espresso/15"}`} />
            ))}
          </div>
        )}

        {(product.isNew || soldOut || onSale) && (
          <span className={`card-badge pointer-events-none absolute left-3 top-3 text-[9.5px] transition-opacity duration-300 md:group-hover/card:opacity-0 ${shown !== null ? "opacity-0" : ""} font-medium uppercase tracking-[0.18em] text-espresso`}>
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
