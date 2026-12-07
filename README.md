# BAGDATLI

Storefront for **BAGDATLI**, a European fashion house of understated luxury. *A legacy of elegance.*

**Brand assets** (`public/brand/`): the BAGDATLI wordmark traced from `brand-source/bagdatli-wordmark-original.jpg`, the wordmark + motto lockup, and the "B" monogram traced from `brand-source/bagdatli-monogram-original.png`. Each comes as `-mask` (used as a CSS mask so it takes the text colour), `-dark` (espresso) and `-light` (white) PNGs. Rebuild with `node scripts/brand/build-brand.mjs`, then `npm run render:icons` for the favicon, app icons and Open Graph image.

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

## Imagery: AI-generated visuals and 3D renders, clearly labelled

There is no photography yet. Two kinds of images are used, and every image is labelled in the gallery and in its alt text:

- **AI-generated visuals** (Figma AI). Each colourway has an isolated product visual, an on-model image, a back view, a detail and a lifestyle image, generated from one fixed garment description per product (`scripts/imagery/build-prompts.mjs` → `scripts/imagery/jobs.json`) so the garment stays as consistent as AI allows. They are a visualisation, not the exact manufactured garment. Every AI file is listed in `src/data/generated-images.json`, and `scripts/imagery/ingest.mjs` registers new ones automatically. Packshot backdrops (front, back, angle) are recoloured to the site's light grey `#EEEDEA` with `node scripts/imagery/regrey.mjs <in> <out>`, which only changes the backdrop, not the garment.
- **3D renders** from the procedural garment studio (`src/lib/garments`) for colourways not yet regenerated. They also power the interactive 3D viewer (`public/models/*.glb`).

**Packshot style** (product images 1 and 3): one garment laid flat and viewed from above, small and centred with generous margin, on a seamless very light neutral grey (`#EEEDEA`), soft shadowless light — the calm merchandising look of a luxury grid. When the new packshots are in, set `--color-tile` in `globals.css` to `#EEEDEA` so tiles and image backgrounds are seamless. The queued generation run is `scripts/imagery/next-run.json` (packshots first).

Campaign/editorial slots are defined in `src/lib/campaign.ts`. Each slot falls back to an existing image until its own file exists in `public/images/campaign/`.

**Replacing with photography:** with Shopify, upload images to the product and tag the alt text with colour and role, e.g. `Essential Straight in Ecru #ecru #model` (roles: `#model #back #detail #lifestyle #angle`). Locally, replace files under `public/images/products/<handle>/<colour>/` (4:5) and remove them from `generated-images.json` so they are shown without an AI label.

## Shopify

With `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` set, Shopify is the single source of truth and is managed entirely in Shopify Admin:

- **Products** (title, description, images, prices, compare-at prices, variants with Color/Size options, SKUs, stock) come from the Storefront API. New products appear automatically; archived or unpublished ones disappear and cannot be bought. Optional extras use metafields in namespace `bagdatli` (subtitle, composition, fit, care, highlights, color_swatches, complete_the_look, new, featured_rank); missing ones are simply not shown. Image alt text `#<color-slug>` assigns images to a colour.
- **Collections**: every published Shopify collection is available at `/collections/<handle>` with its products; site copy for `denim`, `sets`, etc. is kept when the handles match.
- **Caching**: the catalogue is cached and refreshed by webhooks (`/api/webhooks/shopify`, HMAC-verified, duplicate deliveries ignored) within seconds of a change, and at least hourly.
- **Bag**: stores Shopify variant IDs only; each time it opens, prices and stock are re-read from Shopify, and sold-out items are removed.
- **Checkout**: `/api/checkout` validates the variant IDs and live stock, creates a Shopify cart (`cartCreate`, with the customer's country) and redirects to Shopify Checkout. Payment methods, shipping rates, taxes, discount codes, order confirmation and shipping/tracking emails are all configured in Shopify. When the customer returns after a completed order, the bag empties itself.
- **Orders, fulfilment, refunds, customers**: Shopify Admin. The site stores no order or customer data; order webhooks are acknowledged and logged by topic and ID only.

Setup: create a Headless storefront (Storefront API private token), set the variables above on Vercel, run `node scripts/shopify/register-webhooks.mjs` once with an Admin API token from a custom app, and set that app's API secret as `SHOPIFY_WEBHOOK_SECRET`. `scripts/qa/shopify-mock.mjs` + `scripts/qa/shopify-integration.mjs` test the whole flow against a local mock of the Storefront API.

**Videos and photos in collection grids:** add an entry to `src/data/collection-media.ts` (file in `public/videos` or `public/images/campaign`, plus a poster for videos). Tiles span two columns, play muted on screen only, and are hidden while filtering.

**Announcement bar:** edit it in Shopify Admin → Settings → Custom data → Shop metafields, namespace `bagdatli`, key `announcement` (single line text, Storefront access enabled). Without Shopify, set `ANNOUNCEMENT_TEXT`.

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

- **Cart** persists in `localStorage` (`bagdatli:store:v1`). The country is mirrored to the `bagdatli_country` cookie. Checkout re-prices every line on the server.
- **International:** EUR by default; the country selector switches display currency and shipping zone. Locale dictionaries for NL/DE/FR can be enabled in `src/lib/i18n/config.ts`.
- **SEO:** per-page metadata and canonicals, Open Graph, `sitemap.xml`, `robots.txt`, structured data, clean URLs with redirects (`/shop`, `/jeans`, `/sets`, `/new-arrivals`, `/our-story`).
- **Accessibility:** skip link, focus-trapped dialogs, keyboard-operable gallery and lightbox, visible focus, labelled controls, `prefers-reduced-motion` respected (no auto-rotate in 3D, no reveal animations).
- **Security headers:** HSTS, nosniff, frame options, referrer and permissions policies (`next.config.ts`).

## Pre-launch password gate

While the `SITE_PASSWORD` environment variable is set, every page shows the launch screen (`/launch`) until the visitor enters the password. A correct password sets an httpOnly cookie (an HMAC signature, not the password) valid for 30 days. The whole site is `noindex` and `robots.txt` disallows crawling while the gate is on, and APIs answer 401. Logic: `src/proxy.ts`, `src/lib/site-lock.ts`, `src/app/api/unlock`.

**To launch publicly:** delete `SITE_PASSWORD` in Vercel → Project → Settings → Environment Variables, then redeploy. Changing the password signs everyone out.

## Deployment

Deploy to Vercel (or any Node host): set the environment variables, then run `npm run build`. `NEXT_PUBLIC_SITE_URL` must be set to the production URL (it drives canonical URLs, the sitemap and Open Graph tags). The site is currently served on the domain bought for the previous brand name; point a BAGDATLI domain at the Vercel project and update `NEXT_PUBLIC_SITE_URL` when one is available.
