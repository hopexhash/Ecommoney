# MASAL — masalglobal.com

Storefront for **MASAL**, a quiet-luxury menswear label. *Timeless by nature. Refined by design.*

Built with Next.js 16 (App Router, Cache Components, Turbopack), React 19, Tailwind CSS v4 and three.js.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: the store runs without any credentials
npm run dev                  # http://localhost:3000
```

Without credentials the site runs on the **local catalogue** (`src/data/catalog.ts`). Checkout is **disabled** in that mode and says so: it never simulates a payment.

| Script | Purpose |
| --- | --- |
| `npm run build` / `start` | Production build / server |
| `npm run typecheck` | Generate route types and type-check |
| `npm run test:e2e` | Playwright journeys against `BASE_URL` (default `http://localhost:3000`) |
| `npm run render:catalog` | Re-render all product images + GLB models (`--skip-existing`, `CONCURRENCY`) |
| `npm run render:campaign` | Re-render campaign / editorial images (`PREVIEW=1` for fast low-res) |
| `npm run render:icons` | Regenerate favicon / app icons |
| `npm run shopify:seed` | Create the catalogue in Shopify via the Admin API (`--dry-run` first) |

## What needs configuration before launch

| Area | Status without config | To enable |
| --- | --- | --- |
| **Catalogue & inventory** | Local catalogue (12 products, indicative stock) | Shopify: `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_ACCESS_TOKEN` (then run `shopify:seed`) |
| **Checkout & payments** | Disabled, with an honest message (HTTP 501) | Shopify Checkout (automatic when Shopify is configured), or `STRIPE_SECRET_KEY`. Enable iDEAL, cards, Apple Pay, Google Pay and PayPal in the Shopify Payments / Stripe dashboard |
| **Admin** | n/a | Use **Shopify Admin** for products, orders, inventory, discounts, customers. No custom admin is included on purpose |
| **Catalogue revalidation** | Hourly cache | Shopify webhooks → `POST /api/revalidate` with `SHOPIFY_WEBHOOK_SECRET` |
| **Customer accounts / order tracking** | Explanatory page | `NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL` (Shopify Customer Accounts) |
| **Newsletter / contact** | Honest "not available yet" message | `NEWSLETTER_WEBHOOK_URL`, `CONTACT_WEBHOOK_URL` (Klaviyo / Zapier / CRM) |
| **Legal details** | Omitted | `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_COMPANY_ADDRESS`, `NEXT_PUBLIC_COMPANY_COC`, `NEXT_PUBLIC_COMPANY_VAT` |

All variables are documented in [`.env.example`](.env.example). Secrets are read only on the server; nothing sensitive is hard-coded.

### Content to confirm with the manufacturer or legal team

- **Prices, fabric compositions, weights, fits and stock** in `src/data/catalog.ts` are working values and must be confirmed. No manufacturing location or fabric origin is claimed anywhere.
- **Size guide** (`src/data/size-guide.ts`) gives generic body measurements. Replace them with graded garment measurements.
- **Policies** (shipping, returns, privacy, cookies, terms) are sensible drafts aligned with EU consumer law. Have them reviewed before launch.
- **Shipping rates** (`src/lib/i18n/markets.ts → SHIPPING`) must match the rates set in Shopify or Stripe.
- **Exchange rates** for non-EUR display are indicative (`RATES`). EUR is authoritative, and the checkout says so.

## Imagery: 3D renders, clearly labelled

There is no photography yet. Every product and campaign image is a **computer-generated 3D render** produced by the procedural garment studio in `src/lib/garments` (three.js, rendered headless):

- Each colourway gets `front`, `angle` (three-quarter), `back`, `detail` and `still-life` images, all from the **same garment model**. Images are flagged `rendered: true`, carry a discreet "3D render" label in the gallery, and say "3D render" in their alt text.
- `public/models/{handle}.glb` powers the interactive viewer. Per-colour albedo textures live in `public/models/{handle}/{colour}/`.
- There is no on-model photography. The gallery's "model" role is reserved for it; until then the three-quarter render takes its place.

**Replacing with photography:** with Shopify, upload images to the product and use alt-text tags to assign colour and role. For example, `Essential Straight in Ecru #ecru #model` (roles: `#model #back #detail #lifestyle #angle`). Locally, replace the files under `public/images/products/…` (4:5, ≥1600px wide). Campaign images live in `public/images/campaign/`. Drop in photographs with the same names; the alt texts in code mention "3D render" and should be updated too.

## Architecture

```
src/
  app/                      routes (App Router)
    collections/[handle]    Shop all, Jeans, Sets, New arrivals (filters & sort in the URL)
    products/[handle]       product page: gallery, 3D viewer, form, accordions
    api/checkout            Shopify cartCreate → checkoutUrl, or Stripe Checkout Session (server-side prices)
    api/revalidate          Shopify webhook (HMAC-verified) → revalidateTag("products")
    api/newsletter|contact  forward to webhooks, or honest 501
    checkout/success        verifies the Stripe session before confirming anything
  components/               UI (layout, cart drawer, product, collection, store)
  data/                     local catalogue, collections, journal, size guide
  lib/commerce              provider abstraction (local | shopify), filters, cards
  lib/i18n                  markets (22 countries → currency, VAT, shipping zone), dictionaries (en; nl/de/fr ready)
  lib/garments              procedural garment modelling, painting and rendering
  lib/seo.tsx               JSON-LD: Organization, WebSite, ProductGroup, BreadcrumbList, ItemList
scripts/                    render pipeline, Shopify seed, QA
```

- **Cart** persists in `localStorage` (`masal:store:v1`). The country is mirrored to the `masal_country` cookie. Checkout re-prices every line on the server.
- **International:** EUR by default; the country selector switches display currency and shipping zone. Locale dictionaries for NL/DE/FR can be enabled in `src/lib/i18n/config.ts`.
- **SEO:** per-page metadata and canonicals, Open Graph, `sitemap.xml`, `robots.txt`, structured data, clean URLs with redirects (`/shop`, `/jeans`, `/sets`, `/new-arrivals`, `/our-story`).
- **Accessibility:** skip link, focus-trapped dialogs, keyboard-operable gallery and lightbox, visible focus, labelled controls, `prefers-reduced-motion` respected (no auto-rotate in 3D, no reveal animations).
- **Security headers:** HSTS, nosniff, frame options, referrer and permissions policies (`next.config.ts`).

## Deployment

Deploy to Vercel (or any Node host): set the environment variables, then run `npm run build`. Point `masalglobal.com` at the deployment and set `NEXT_PUBLIC_SITE_URL`.
