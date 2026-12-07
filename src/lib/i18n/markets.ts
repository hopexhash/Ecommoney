/**
 * Markets: countries we sell to, their display currency, shipping zone and VAT.
 *
 * Display currencies other than EUR use indicative exchange rates unless
 * Shopify Markets is enabled (then Shopify localises prices at checkout).
 * Update RATES periodically or wire them to a rates API.
 */
export type ShippingZone = "nl" | "eu" | "europe" | "na" | "world";

export interface Market {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  currency: string;
  zone: ShippingZone;
  vat?: number; // standard VAT rate, informational
}

export const RATES: Record<string, number> = {
  EUR: 1,
  GBP: 0.85,
  USD: 1.08,
  CHF: 0.94,
  SEK: 11.3,
  DKK: 7.46,
  NOK: 11.6,
  PLN: 4.3,
  CAD: 1.48,
  AUD: 1.65,
  AED: 3.97,
};

export const MARKETS: Market[] = [
  { code: "NL", name: "Netherlands", currency: "EUR", zone: "nl", vat: 21 },
  { code: "BE", name: "Belgium", currency: "EUR", zone: "eu", vat: 21 },
  { code: "DE", name: "Germany", currency: "EUR", zone: "eu", vat: 19 },
  { code: "FR", name: "France", currency: "EUR", zone: "eu", vat: 20 },
  { code: "LU", name: "Luxembourg", currency: "EUR", zone: "eu", vat: 17 },
  { code: "AT", name: "Austria", currency: "EUR", zone: "eu", vat: 20 },
  { code: "IT", name: "Italy", currency: "EUR", zone: "eu", vat: 22 },
  { code: "ES", name: "Spain", currency: "EUR", zone: "eu", vat: 21 },
  { code: "PT", name: "Portugal", currency: "EUR", zone: "eu", vat: 23 },
  { code: "IE", name: "Ireland", currency: "EUR", zone: "eu", vat: 23 },
  { code: "FI", name: "Finland", currency: "EUR", zone: "eu", vat: 25.5 },
  { code: "GR", name: "Greece", currency: "EUR", zone: "eu", vat: 24 },
  { code: "DK", name: "Denmark", currency: "DKK", zone: "eu", vat: 25 },
  { code: "SE", name: "Sweden", currency: "SEK", zone: "eu", vat: 25 },
  { code: "PL", name: "Poland", currency: "PLN", zone: "eu", vat: 23 },
  { code: "GB", name: "United Kingdom", currency: "GBP", zone: "europe" },
  { code: "CH", name: "Switzerland", currency: "CHF", zone: "europe" },
  { code: "NO", name: "Norway", currency: "NOK", zone: "europe" },
  { code: "US", name: "United States", currency: "USD", zone: "na" },
  { code: "CA", name: "Canada", currency: "CAD", zone: "na" },
  { code: "AU", name: "Australia", currency: "AUD", zone: "world" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", zone: "world" },
];

/** Shipping rates in EUR minor units. Mirror these in Shopify / Stripe. */
export const SHIPPING: Record<ShippingZone, { standard: number; freeFrom: number | null; days: string; label: string }> = {
  nl: { standard: 495, freeFrom: 15000, days: "1–2 business days", label: "Netherlands" },
  eu: { standard: 995, freeFrom: 25000, days: "2–5 business days", label: "European Union" },
  europe: { standard: 1995, freeFrom: 35000, days: "3–6 business days", label: "UK, Switzerland & Norway" },
  na: { standard: 2495, freeFrom: 40000, days: "4–8 business days", label: "United States & Canada" },
  world: { standard: 2995, freeFrom: 50000, days: "5–10 business days", label: "Rest of world" },
};

export function marketFor(code?: string | null): Market {
  return MARKETS.find((m) => m.code === code) ?? MARKETS[0];
}

export function convert(amountEurMinor: number, currency: string) {
  return Math.round(amountEurMinor * (RATES[currency] ?? 1));
}

export function formatMoney(minor: number, currency = "EUR", locale = "en-IE") {
  const fractionDigits = minor % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

export function shippingFor(zone: ShippingZone, subtotalEur: number) {
  const s = SHIPPING[zone];
  const free = s.freeFrom !== null && subtotalEur >= s.freeFrom;
  return { amount: free ? 0 : s.standard, freeFrom: s.freeFrom, remaining: s.freeFrom ? Math.max(0, s.freeFrom - subtotalEur) : null, days: s.days };
}
