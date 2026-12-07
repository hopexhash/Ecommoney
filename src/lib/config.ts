/**
 * Central site configuration. Secrets are only ever read on the server; any
 * value used in the browser must be prefixed with NEXT_PUBLIC_.
 */
export const SITE = {
  name: "MASAL",
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "MASAL",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://masalamsterdam.com").replace(/\/$/, ""),
  tagline: "Timeless by nature. Refined by design.",
  description:
    "MASAL is a European menswear house for quiet luxury: premium denim and matching sets with timeless silhouettes, restrained details and an old-money sensibility.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "care@masalglobal.com",
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/masalglobal",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "https://www.tiktok.com/@masalglobal",
    pinterest: process.env.NEXT_PUBLIC_PINTEREST_URL ?? "https://www.pinterest.com/masalglobal",
  },
  defaultCurrency: "EUR",
  defaultCountry: "NL",
  freeShippingThreshold: 25000, // minor units (EUR)
} as const;

export type CommerceProvider = "shopify" | "local";

/** Server-only: which commerce backend is active. */
export function commerceProvider(): CommerceProvider {
  return process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ? "shopify" : "local";
}

/** Server-only: which checkout is available. */
export function checkoutProvider(): "shopify" | "stripe" | "none" {
  if (commerceProvider() === "shopify") return "shopify";
  if (process.env.STRIPE_SECRET_KEY) return "stripe";
  return "none";
}
