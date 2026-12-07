/**
 * Central site configuration. Secrets are only ever read on the server; any
 * value used in the browser must be prefixed with NEXT_PUBLIC_.
 */
export const SITE = {
  name: "BAGDATLI",
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME ?? "BAGDATLI",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  tagline: "A legacy of elegance.",
  description:
    "BAGDATLI is a European fashion house of understated luxury: timeless denim and matching sets with refined silhouettes, considered details and enduring sophistication.",
  /** Client-service address. Set NEXT_PUBLIC_CONTACT_EMAIL; without it the site points to the contact form. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Social profiles. Only the ones that are configured are shown. */
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "",
    pinterest: process.env.NEXT_PUBLIC_PINTEREST_URL ?? "",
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
