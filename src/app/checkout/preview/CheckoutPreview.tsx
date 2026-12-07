"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useBag, useMarket } from "@/components/store/store";
import { Price } from "@/components/ui/Price";
import { ChevronDown } from "@/components/ui/Icons";
import { MARKETS, convert, formatMoney, shippingFor } from "@/lib/i18n/markets";

export type PreviewLine = { key: string; title: string; detail: string; image: string; price: number; quantity: number };

const PAYMENT = [
  { id: "ideal", label: "iDEAL", note: "Pay with your Dutch bank" },
  { id: "card", label: "Credit or debit card", note: "Visa, Mastercard, American Express" },
  { id: "applepay", label: "Apple Pay", note: "On supported devices" },
  { id: "googlepay", label: "Google Pay", note: "On supported devices" },
  { id: "paypal", label: "PayPal", note: "You will be redirected to PayPal" },
];

const field = "h-12 w-full border border-line bg-white px-4 text-[14px] text-espresso placeholder:text-muted/70 focus:border-espresso focus:outline-none";

export function CheckoutPreview({ sample }: { sample: PreviewLine[] }) {
  const { lines: bag } = useBag();
  const { market, setCountry } = useMarket();
  const [pay, setPay] = useState("ideal");
  const [summaryOpen, setSummaryOpen] = useState(false);

  const usingBag = bag.length > 0;
  const lines: PreviewLine[] = usingBag
    ? bag.map((l) => ({ key: l.variantId, title: l.title.replace(/^BAGDATLI\s+/, ""), detail: `${l.colorName} · Size ${l.size}`, image: l.image, price: l.price, quantity: l.quantity }))
    : sample;
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const ship = shippingFor(market.zone, subtotal);
  const total = subtotal + ship.amount;
  const cur = market.currency;

  const summary = (
    <div>
      <ul className="space-y-5">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-4">
            <div className="relative h-[84px] w-[68px] shrink-0 bg-tile">
              <Image src={l.image} alt="" fill sizes="68px" className="object-cover" />
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1 text-[10px] text-ivory">{l.quantity}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] leading-snug">{l.title}</p>
              <p className="mt-1 text-[12px] text-muted">{l.detail}</p>
            </div>
            <Price amount={l.price * l.quantity} className="shrink-0 text-[13.5px]" />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-2 border-t border-line pt-6">
        <input className={field} placeholder="Gift card or discount code" aria-label="Gift card or discount code" />
        <button type="button" className="btn btn-outline shrink-0 px-6" disabled>
          Apply
        </button>
      </div>
      <dl className="mt-6 space-y-2.5 border-t border-line pt-6 text-[13.5px]">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd><Price amount={subtotal} /></dd>
        </div>
        <div className="flex justify-between">
          <dt>Shipping</dt>
          <dd>{ship.amount === 0 ? "Complimentary" : formatMoney(convert(ship.amount, cur), cur)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-4 text-[16px] font-medium">
          <dt>Total</dt>
          <dd><Price amount={total} /></dd>
        </div>
        <p className="text-[12px] text-muted">Including VAT. Delivery {ship.days}.</p>
      </dl>
    </div>
  );

  return (
    <div className="pt-[calc(var(--announce-h)+var(--header-h))]">
      <div className="border-b border-line bg-mist">
        <p className="container-luxe py-3 text-center text-[12px] leading-relaxed text-muted">
          Checkout preview — this page shows how checkout will look. Payments are not connected yet, so no order is placed and no payment details are asked for.
        </p>
      </div>

      {/* Phones: collapsible order summary */}
      <div className="border-b border-line bg-mist lg:hidden">
        <button type="button" className="container-luxe flex w-full items-center justify-between py-4 text-[13px]" aria-expanded={summaryOpen} onClick={() => setSummaryOpen((o) => !o)}>
          <span className="flex items-center gap-2">
            {summaryOpen ? "Hide" : "Show"} order summary <ChevronDown size={12} className={`transition-transform duration-300 ${summaryOpen ? "rotate-180" : ""}`} />
          </span>
          <Price amount={total} className="font-medium" />
        </button>
        <div className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-expo)] ${summaryOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="container-luxe pb-6 pt-3">{summary}</div>
          </div>
        </div>
      </div>

      <div className="container-luxe grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-20 lg:py-14 xl:grid-cols-[minmax(0,1fr)_460px]">
        <form className="mx-auto w-full max-w-[600px] lg:mx-0 lg:justify-self-end" onSubmit={(e) => e.preventDefault()} aria-label="Checkout (preview)">
          <nav aria-label="Checkout steps" className="mb-10 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted">
            <Link href="/cart" className="hover:text-espresso">Bag</Link>
            <span aria-hidden="true">/</span>
            <span className="text-espresso">Details</span>
            <span aria-hidden="true">/</span>
            <span>Payment</span>
          </nav>

          <section aria-labelledby="co-contact">
            <div className="flex items-baseline justify-between">
              <h2 id="co-contact" className="heading text-[18px]">Contact</h2>
              <Link href="/account" className="text-[12px] text-muted underline underline-offset-4 hover:text-espresso">Sign in</Link>
            </div>
            <input className={`${field} mt-5`} type="email" placeholder="Email address" aria-label="Email address" autoComplete="email" />
            <label className="mt-3 flex items-center gap-2.5 text-[12.5px] text-muted">
              <input type="checkbox" className="h-4 w-4 accent-espresso" /> Email me about new collections and private releases
            </label>
          </section>

          <section aria-labelledby="co-delivery" className="mt-12">
            <h2 id="co-delivery" className="heading text-[18px]">Delivery</h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="relative col-span-2">
                <span className="sr-only">Country / region</span>
                <select className={`${field} cursor-pointer appearance-none`} value={market.code} onChange={(e) => setCountry(e.target.value)}>
                  {MARKETS.map((m) => (
                    <option key={m.code} value={m.code}>{m.name}</option>
                  ))}
                </select>
                <ChevronDown size={12} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
              </label>
              <input className={field} placeholder="First name" aria-label="First name" autoComplete="given-name" />
              <input className={field} placeholder="Last name" aria-label="Last name" autoComplete="family-name" />
              <input className={`${field} col-span-2`} placeholder="Address" aria-label="Address" autoComplete="address-line1" />
              <input className={`${field} col-span-2`} placeholder="Apartment, suite (optional)" aria-label="Apartment, suite" autoComplete="address-line2" />
              <input className={field} placeholder="Postcode" aria-label="Postcode" autoComplete="postal-code" />
              <input className={field} placeholder="City" aria-label="City" autoComplete="address-level2" />
              <input className={`${field} col-span-2`} placeholder="Phone (for delivery updates)" aria-label="Phone" autoComplete="tel" />
            </div>
          </section>

          <section aria-labelledby="co-shipping" className="mt-12">
            <h2 id="co-shipping" className="heading text-[18px]">Shipping method</h2>
            <div className="mt-5 flex items-center justify-between border border-espresso px-4 py-4 text-[13.5px]">
              <span>
                Standard delivery
                <span className="mt-0.5 block text-[12px] text-muted">{ship.days}</span>
              </span>
              <span>{ship.amount === 0 ? "Complimentary" : formatMoney(convert(ship.amount, cur), cur)}</span>
            </div>
          </section>

          <section aria-labelledby="co-payment" className="mt-12">
            <h2 id="co-payment" className="heading text-[18px]">Payment</h2>
            <p className="mt-2 text-[12.5px] text-muted">All transactions are secure and encrypted. You complete payment on the payment provider&apos;s secure page.</p>
            <div className="mt-5 divide-y divide-line border border-line" role="radiogroup" aria-label="Payment method">
              {PAYMENT.map((p) => (
                <label key={p.id} className={`flex cursor-pointer items-center gap-3 px-4 py-4 text-[13.5px] transition-colors ${pay === p.id ? "bg-mist" : ""}`}>
                  <input type="radio" name="pay" value={p.id} checked={pay === p.id} onChange={() => setPay(p.id)} className="h-4 w-4 accent-espresso" />
                  <span className="flex-1">
                    {p.label}
                    <span className="mt-0.5 block text-[12px] text-muted">{p.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <button type="submit" className="btn btn-primary mt-10 w-full" disabled aria-describedby="co-note">
            Pay <Price amount={total} />
          </button>
          <p id="co-note" className="mt-3 text-center text-[12px] text-muted">
            Preview only — payment is switched off until a payment provider is connected.
          </p>
          {!usingBag && <p className="mt-6 text-center text-[12px] text-muted">Showing two sample pieces because your bag is empty.</p>}
        </form>

        <aside className="hidden lg:block" aria-label="Order summary">
          <div className="sticky top-[calc(var(--header-h)+2rem)] bg-mist p-8">{summary}</div>
        </aside>
      </div>
    </div>
  );
}
