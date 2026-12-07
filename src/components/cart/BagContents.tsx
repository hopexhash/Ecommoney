"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { useBag, useMarket, useUI } from "@/components/store/store";
import { Price } from "@/components/ui/Price";
import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import {
  SHIPPING,
  convert,
  formatMoney,
  shippingFor,
} from "@/lib/i18n/markets";
import { CheckoutButton } from "./CheckoutButton";
import { PaymentIcons } from "@/components/layout/PaymentIcons";

export function FreeShippingBar() {
  const { subtotal } = useBag();
  const { market } = useMarket();
  const ship = shippingFor(market.zone, subtotal);
  if (ship.freeFrom === null) return null;
  const pct = Math.min(100, (subtotal / ship.freeFrom) * 100);
  return (
    <div>
      <p className="text-[12.5px]" aria-live="polite">
        {ship.remaining ? (
          <>
            You are <Price amount={ship.remaining} className="font-semibold" />{" "}
            away from complimentary shipping
          </>
        ) : (
          "You have unlocked complimentary shipping"
        )}
      </p>
      <div
        className="mt-2.5 h-px w-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label="Progress toward complimentary shipping"
      >
        <div
          className="h-px bg-espresso transition-[width] duration-700 ease-[var(--ease-luxe)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function BagLines({ compact = false }: { compact?: boolean }) {
  const { lines, update, remove } = useBag();
  const { closeBag } = useUI();
  // Lines being removed: they slide out and fade, then the row closes up, and
  // only then is the line taken out of the bag.
  const [leaving, setLeaving] = useState<string[]>([]);
  const removeSmoothly = (id: string) => {
    if (leaving.includes(id)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return remove(id);
    setLeaving((v) => [...v, id]);
    window.setTimeout(() => {
      remove(id);
      setLeaving((v) => v.filter((x) => x !== id));
    }, 620);
  };
  return (
    <ul>
      {lines.map((l, i) => {
        const out = leaving.includes(l.variantId);
        return (
          <li
            key={l.variantId}
            aria-hidden={out || undefined}
            className={`bag-line grid transition-[grid-template-rows,opacity] duration-[420ms] ease-[var(--ease-expo)] ${out ? "grid-rows-[0fr] opacity-0 delay-[200ms]" : "grid-rows-[1fr] opacity-100"} ${i > 0 ? "border-t border-line" : ""}`}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                className={`flex gap-4 py-5 transition-[translate,opacity] duration-300 ease-[var(--ease-expo)] ${out ? "translate-x-8 opacity-0" : ""}`}
              >
                <Link
                  href={`/products/${l.handle}?color=${l.color}`}
                  onClick={closeBag}
                  className={`relative shrink-0 bg-mist ${compact ? "h-[120px] w-[96px]" : "h-[150px] w-[120px]"}`}
                >
                  <Image
                    src={l.image}
                    alt={`${l.title} in ${l.colorName}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/products/${l.handle}?color=${l.color}`}
                      onClick={closeBag}
                      className="text-[13.5px] leading-snug"
                    >
                      {l.title.replace("BAGDATLI ", "")}
                    </Link>
                    <Price
                      amount={l.price * l.quantity}
                      className="shrink-0 text-[13.5px]"
                    />
                  </div>
                  <p className="mt-1 text-[12.5px] text-muted">
                    {l.colorName} · Size {l.size}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div
                      className="flex items-center border border-line"
                      role="group"
                      aria-label={`Quantity for ${l.title}`}
                    >
                      <button
                        type="button"
                        className="p-2.5 disabled:opacity-30"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          l.quantity <= 1
                            ? removeSmoothly(l.variantId)
                            : update(l.variantId, l.quantity - 1)
                        }
                      >
                        <MinusIcon size={14} />
                      </button>
                      <span
                        className="w-7 text-center text-[13px]"
                        aria-live="polite"
                      >
                        <span key={l.quantity} className="tick inline-block">
                          {l.quantity}
                        </span>
                      </span>
                      <button
                        type="button"
                        className="p-2.5 disabled:opacity-30"
                        aria-label="Increase quantity"
                        disabled={l.quantity >= l.maxQuantity}
                        onClick={() => update(l.variantId, l.quantity + 1)}
                      >
                        <PlusIcon size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-[12px] text-muted underline underline-offset-4 hover:text-espresso"
                      onClick={() => removeSmoothly(l.variantId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BagSummary() {
  const { subtotal } = useBag();
  const { market } = useMarket();
  const ship = shippingFor(market.zone, subtotal);
  const cur = market.currency;
  return (
    <div className="space-y-2.5 text-[13.5px]">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <Price amount={subtotal} />
      </div>
      <div className="flex justify-between">
        <span>Shipping to {market.name}</span>
        <span suppressHydrationWarning>
          {ship.amount === 0
            ? "Complimentary"
            : formatMoney(convert(ship.amount, cur), cur)}
        </span>
      </div>
      <div className="flex justify-between border-t border-line pt-3 text-[15px] font-semibold">
        <span>Estimated total</span>
        <Price amount={subtotal + ship.amount} />
      </div>
      <p className="pt-1 text-[11.5px] leading-relaxed text-muted">
        {market.zone === "nl" || market.zone === "eu"
          ? "Prices include VAT."
          : "Prices shown exclude local import duties and taxes, which are calculated at checkout."}{" "}
        {cur !== "EUR" &&
          "Amounts in " +
            cur +
            " are indicative; final pricing is confirmed at checkout."}{" "}
        Delivery {SHIPPING[market.zone].days}.
      </p>
    </div>
  );
}

export function BagFooter() {
  return (
    <div className="space-y-5">
      <BagSummary />
      <CheckoutButton />
      <PaymentIcons className="justify-center" />
    </div>
  );
}
