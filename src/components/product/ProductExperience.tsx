"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { ClientProduct } from "@/lib/commerce/client-product";
import { useBag, useMarket } from "@/components/store/store";
import { Price } from "@/components/ui/Price";
import { CheckIcon, CloseIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { SHIPPING, convert, formatMoney } from "@/lib/i18n/markets";
import { ALPHA_GUIDE, HOW_TO_MEASURE, WAIST_GUIDE } from "@/data/size-guide";
import { Gallery } from "./Gallery";
import { SizeTable } from "./SizeTable";

const LOW_STOCK = 3;

/** Reads ?color= so links from cards land on the right colourway. */
export function ProductExperienceFromParams(props: { product: ClientProduct; details: ReactNode }) {
  const params = useSearchParams();
  const requested = params.get("color");
  const initial = props.product.colors.find((c) => c.slug === requested)?.slug ?? props.product.colors[0].slug;
  return <ProductExperience key={initial} {...props} initialColor={initial} />;
}

export function ProductExperience({ product, initialColor, details }: { product: ClientProduct; initialColor: string; details: ReactNode }) {
  const [colorSlug, setColorSlug] = useState(initialColor);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"add" | "buy" | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const { add } = useBag();
  const { market } = useMarket();
  const ctaRef = useRef<HTMLDivElement>(null);
  const sizeGroupRef = useRef<HTMLFieldSetElement>(null);

  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const colorVariants = product.variants.filter((v) => v.color === color.slug);
  const variant = size ? colorVariants.find((v) => v.size === size) : undefined;
  const soldOut = colorVariants.every((v) => !v.available);
  const maxQty = variant ? Math.max(1, Math.min(10, variant.quantityAvailable)) : 10;
  const name = product.title.replace(/^BAGDATLI\s+/, "");

  function selectColor(slug: string) {
    setColorSlug(slug);
    setError(null);
    const url = new URL(window.location.href);
    if (slug === product.colors[0].slug) url.searchParams.delete("color");
    else url.searchParams.set("color", slug);
    window.history.replaceState(window.history.state, "", url);
    const v = size ? product.variants.find((x) => x.color === slug && x.size === size) : undefined;
    if (v && !v.available) setSize(null);
  }

  useEffect(() => {
    setQty((q) => Math.min(q, maxQty));
  }, [maxQty]);

  // Sticky mobile bar appears once the main CTA scrolls out of view.
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      setStickyVisible(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function addToBag(open: boolean) {
    if (!variant) {
      setError("Please select a size.");
      sizeGroupRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      sizeGroupRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
      return false;
    }
    if (!variant.available) {
      setError("This size is sold out.");
      return false;
    }
    setError(null);
    add(
      {
        variantId: variant.id,
        handle: product.handle,
        title: product.title,
        color: color.slug,
        colorName: color.name,
        size: variant.size,
        price: variant.price.amount,
        image: color.images[0]?.src ?? "",
        maxQuantity: Math.max(1, variant.quantityAvailable),
      },
      qty,
      open,
    );
    return true;
  }

  async function buyNow() {
    if (!variant) return addToBag(false);
    setBusy("buy");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: [{ variantId: variant.id, quantity: qty }], country: market.code }),
      });
      const data = (await res.json()) as { url?: string; cartId?: string; error?: string };
      if (res.ok && data.url) {
        window.location.assign(data.url);
        return;
      }
      setError(data.error ?? "Checkout is temporarily unavailable.");
    } catch {
      setError("We could not reach checkout. Please check your connection and try again.");
    }
    setBusy(null);
  }

  const ship = SHIPPING[market.zone];
  const textureBase = color.textures?.main ?? color.textures?.top;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-12 lg:grid-cols-[auto_minmax(340px,440px)] lg:justify-center lg:gap-16 xl:gap-24 3xl:grid-cols-[auto_minmax(380px,480px)]">
      <div>
        <Gallery images={color.images} title={`${name}, ${color.name}`} model={product.model3d ? { src: product.model3d.src, textureBase } : undefined} />
      </div>

      <div className="stagger-in md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:self-start md:pt-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow mb-3 text-bronze">
              {product.subtitle}
              {product.isNew ? " · New" : ""}
            </p>
            <h1 className="heading text-[clamp(1.35rem,2vw,1.75rem)]">{product.title.replace(/^BAGDATLI\s+/, "")}</h1>
          </div>
        </div>
        <p className="mt-4 text-[15px] tracking-[0.06em] text-espresso">
          <Price amount={variant?.price.amount ?? product.price.amount} compareAt={variant ? variant.compareAtPrice?.amount : product.compareAtPrice?.amount} />
        </p>
        <p className="mt-1 text-[11.5px] text-muted">
          {variant?.sku ? <span className="mr-1">Ref. {variant.sku} ·</span> : null}
          {market.currency === "EUR" ? "Incl. VAT where applicable." : "Indicative conversion. You are charged in EUR at checkout."} Shipping calculated at checkout.
        </p>

        {/* Colour */}
        <fieldset className="mt-8 border-t border-line pt-7">
          <legend className="label mb-3.5 flex gap-2 md:text-[10.5px] text-espresso">
            Colour <span className="font-normal normal-case tracking-normal text-muted">— {color.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((c) => {
              const out = product.variants.filter((v) => v.color === c.slug).every((v) => !v.available);
              return (
                <label key={c.slug} className="group relative cursor-pointer" title={c.name}>
                  <input type="radio" name="color" value={c.slug} checked={c.slug === color.slug} onChange={() => selectColor(c.slug)} className="peer sr-only" />
                  <span className="block rounded-full p-[3px] ring-1 ring-transparent transition peer-checked:ring-espresso peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-espresso group-hover:ring-line-strong">
                    <span className="block h-6 w-6 rounded-full border border-black/10" style={{ background: c.swatch }} />
                  </span>
                  {out && <span className="pointer-events-none absolute left-1/2 top-1/2 h-px w-8 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-espresso/60" aria-hidden="true" />}
                  <span className="sr-only">
                    {c.name}
                    {out ? " (sold out)" : ""}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Size */}
        <fieldset className="mt-7" ref={sizeGroupRef} aria-describedby={error ? "pdp-error" : undefined}>
          <div className="mb-3.5 flex items-center justify-between">
            <legend className="label md:text-[10.5px] text-espresso">
              {product.sizeSystem === "waist" ? "Waist size" : "Size"}
              {size && <span className="ml-2 font-normal normal-case tracking-normal text-muted">— {size}</span>}
            </legend>
            <button type="button" className="text-[11.5px] tracking-[0.04em] text-espresso underline underline-offset-4 hover:text-muted" onClick={() => setGuideOpen(true)}>
              Size guide
            </button>
          </div>
          <div className={`grid gap-1.5 ${product.sizeSystem === "waist" ? "grid-cols-5" : "grid-cols-6"}`}>
            {product.sizes.map((s) => {
              const v = colorVariants.find((x) => x.size === s);
              const out = !v?.available;
              return (
                <label key={s} className={`relative ${out ? "cursor-not-allowed" : "cursor-pointer"}`}>
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    disabled={out}
                    checked={size === s}
                    onChange={() => {
                      setSize(s);
                      setError(null);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-11 items-center justify-center border text-[12.5px] tabular-nums transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-espresso ${
                      out ? "relative overflow-hidden border-line text-stone before:absolute before:left-[-10%] before:top-1/2 before:h-px before:w-[120%] before:-rotate-[24deg] before:bg-line-strong" : "border-line-strong text-espresso hover:border-espresso peer-checked:border-espresso peer-checked:bg-espresso peer-checked:text-ivory"
                    }`}
                  >
                    {s}
                  </span>
                  {out && <span className="sr-only"> (sold out)</span>}
                </label>
              );
            })}
          </div>
          <p className="mt-3 min-h-[18px] text-[12px]" aria-live="polite">
            {soldOut ? (
              <span className="text-error">This colour is currently sold out.</span>
            ) : variant ? (
              variant.quantityAvailable <= LOW_STOCK ? (
                <span className="text-espresso">Only {variant.quantityAvailable} left in this size.</span>
              ) : (
                <span className="flex items-center gap-1.5 text-success">
                  <CheckIcon size={13} /> In stock — ready to ship
                </span>
              )
            ) : (
              <span className="text-muted">{product.sizeSystem === "waist" ? "Select your waist size." : "Select your size."}</span>
            )}
          </p>
        </fieldset>

        {/* Quantity + CTA */}
        <div className="mt-6 flex gap-3" ref={ctaRef}>
          <div className="flex h-12 items-center border border-line-strong" role="group" aria-label="Quantity">
            <button type="button" className="flex h-full w-11 items-center justify-center disabled:opacity-30" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
              <MinusIcon size={14} />
            </button>
            <output className="w-8 text-center text-[14px] tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>
              {qty}
            </output>
            <button type="button" className="flex h-full w-11 items-center justify-center disabled:opacity-30" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty} aria-label="Increase quantity">
              <PlusIcon size={14} />
            </button>
          </div>
          <button type="button" className="btn btn-primary h-12 flex-1" onClick={() => addToBag(true)} disabled={soldOut || busy !== null}>
            {soldOut ? "Sold out" : "Add to bag"}
          </button>
        </div>
        <button type="button" className="btn btn-outline mt-2.5 h-12 w-full" onClick={buyNow} disabled={soldOut || busy !== null} aria-busy={busy === "buy"}>
          {busy === "buy" ? "Preparing secure checkout…" : "Buy now"}
        </button>
        {error && (
          <p id="pdp-error" role="alert" className="mt-3 text-[12.5px] text-error">
            {error}
          </p>
        )}

        <ul className="mt-7 space-y-2.5 border-y border-line py-6 text-[12.5px] text-muted">
          {[
            <>
              Delivery to {market.name} in {ship.days}
              {ship.freeFrom !== null && <> · complimentary over {formatMoney(convert(ship.freeFrom, market.currency), market.currency)}</>}
            </>,
            <>30-day returns and exchanges</>,
            <>Secure payment — iDEAL, cards, Apple Pay, Google Pay, PayPal</>,
          ].map((t, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-[0.65em] h-px w-3 shrink-0 bg-taupe" aria-hidden="true" />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        {details}
      </div>

      {/* Sticky mobile bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/97 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-500 ease-[var(--ease-luxe)] md:hidden ${
          stickyVisible ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!stickyVisible}
        inert={!stickyVisible}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-espresso">{name}</p>
            <p className="text-[12px] text-muted">
              <Price amount={product.price.amount} /> · {color.name}
              {size ? ` · ${size}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary h-12 shrink-0 px-6"
            disabled={soldOut}
            onClick={() => {
              if (!addToBag(true)) sizeGroupRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
            }}
          >
            {soldOut ? "Sold out" : size ? "Add to bag" : "Select size"}
          </button>
        </div>
      </div>

      {guideOpen && <SizeGuideDialog system={product.sizeSystem} highlight={size ?? undefined} onClose={() => setGuideOpen(false)} />}
    </div>
  );
}

function SizeGuideDialog({ system, highlight, onClose }: { system: "waist" | "alpha"; highlight?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="size-guide-title"
      className="m-0 ml-auto h-full max-h-none w-full max-w-[560px] bg-ivory p-0 text-espresso backdrop:bg-ink/40"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-6">
          <h2 id="size-guide-title" className="label">
            Size guide
          </h2>
          <button type="button" className="flex h-10 w-10 items-center justify-center" onClick={onClose} aria-label="Close size guide">
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <SizeTable guide={system === "waist" ? WAIST_GUIDE : ALPHA_GUIDE} highlight={highlight} />
          <p className="mt-4 text-[12px] leading-relaxed text-muted">
            Indicative body measurements. If you are between sizes, choose the larger size for a relaxed fit or the smaller for a closer fit.
          </p>
          <h3 className="label mt-10 mb-4">How to measure</h3>
          <dl className="space-y-4 text-[13px]">
            {HOW_TO_MEASURE.map((m) => (
              <div key={m.term}>
                <dt className="font-medium">{m.term}</dt>
                <dd className="mt-1 text-muted">{m.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 text-[13px] text-muted">
            Still unsure?{" "}
            <a href="/contact" className="link-underline text-espresso">
              Ask our client service
            </a>{" "}
            for fit advice.
          </p>
        </div>
      </div>
    </dialog>
  );
}
