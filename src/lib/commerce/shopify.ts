/**
 * Shopify Storefront API provider.
 *
 * Active when SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN are set.
 * Products, prices, inventory, collections and discounts are then managed in
 * Shopify Admin; checkout runs on Shopify Checkout (iDEAL, cards, Apple Pay,
 * Google Pay, PayPal and Shop Pay — enable them under Settings → Payments).
 *
 * Conventions (created automatically by `npm run shopify:seed`):
 *  - Options named "Color" and "Size".
 *  - Product type "Denim" or "Sets" (or membership of collections `denim` / `sets`).
 *  - Image alt text may contain `#<color-slug>` (e.g. "#indigo-rinse") to assign
 *    images to a colour, and `#model`, `#back`, `#detail`, `#lifestyle` for roles.
 *  - Metafields in namespace `bagdatli`: subtitle, composition, fit, care,
 *    highlights (multi-line), complete_the_look (comma separated handles),
 *    color_swatches (JSON: {"Indigo Rinse":"#283247"}), new (boolean).
 */
import type { CheckoutLine, CollectionHandle, ImageRole, Product, ProductColor, ProductImage } from "./types";

import type { Collection } from "./types";

const API_VERSION = process.env.SHOPIFY_API_VERSION ?? "2026-10";

function endpoint() {
  // Test-only override (e.g. a local mock of the Storefront API). Never used in production.
  if (process.env.SHOPIFY_STOREFRONT_ENDPOINT && process.env.VERCEL_ENV !== "production") return process.env.SHOPIFY_STOREFRONT_ENDPOINT;
  const domain = process.env.SHOPIFY_STORE_DOMAIN!.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${domain}/api/${API_VERSION}/graphql.json`;
}

/** Shopify variant IDs look like gid://shopify/ProductVariant/123. */
export const isVariantGid = (id: string) => /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);

export async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;
  const isPrivate = token.startsWith("shpat_") || process.env.SHOPIFY_STOREFRONT_TOKEN_TYPE === "private";
  const res = await fetch(endpoint(), {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      "Content-Type": "application/json",
      ...(isPrivate ? { "Shopify-Storefront-Private-Token": token } : { "X-Shopify-Storefront-Access-Token": token }),
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify Storefront API error ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  return json.data as T;
}

const PRODUCT_FIELDS = /* GraphQL */ `
  fragment P on Product {
    id handle title description createdAt productType tags availableForSale
    seo { title description }
    collections(first: 10) { nodes { handle } }
    options { name optionValues { name swatch { color } } }
    priceRange { minVariantPrice { amount currencyCode } }
    compareAtPriceRange { minVariantPrice { amount currencyCode } }
    images(first: 40) { nodes { url altText width height } }
    variants(first: 120) {
      nodes {
        id sku availableForSale quantityAvailable
        selectedOptions { name value }
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        image { url }
      }
    }
    metafields(identifiers: [
      { namespace: "bagdatli", key: "subtitle" }, { namespace: "bagdatli", key: "composition" },
      { namespace: "bagdatli", key: "fit" }, { namespace: "bagdatli", key: "care" },
      { namespace: "bagdatli", key: "highlights" }, { namespace: "bagdatli", key: "complete_the_look" },
      { namespace: "bagdatli", key: "color_swatches" }, { namespace: "bagdatli", key: "new" },
      { namespace: "bagdatli", key: "model_3d" }, { namespace: "bagdatli", key: "featured_rank" }
    ]) { key value }
  }
`;

interface SImage { url: string; altText: string | null; width: number; height: number }
interface SMoney { amount: string; currencyCode: string }
interface SProduct {
  id: string; handle: string; title: string; description: string; createdAt: string; productType: string; tags: string[];
  seo: { title: string | null; description: string | null };
  collections: { nodes: { handle: string }[] };
  options: { name: string; optionValues: { name: string; swatch: { color: string | null } | null }[] }[];
  priceRange: { minVariantPrice: SMoney };
  compareAtPriceRange: { minVariantPrice: SMoney };
  images: { nodes: SImage[] };
  variants: { nodes: { id: string; sku: string; availableForSale: boolean; quantityAvailable: number | null; selectedOptions: { name: string; value: string }[]; price: SMoney; compareAtPrice: SMoney | null; image: { url: string } | null }[] };
  metafields: ({ key: string; value: string } | null)[];
}

interface SCollection { handle: string; title: string; description: string; seo: { title: string | null; description: string | null }; image: SImage | null }
interface SVariantNode { id: string; availableForSale: boolean; quantityAvailable: number | null; price: SMoney; compareAtPrice: SMoney | null; product: { handle: string } }
export interface LiveVariant { id: string; available: boolean; quantityAvailable: number; price: number; compareAt?: number; handle: string }

/** Shopify collection → site collection; editorial copy from the local definition when one exists. */
export function mergeCollection(sc: SCollection, local?: Collection): Collection {
  return {
    handle: sc.handle,
    title: local?.title ?? sc.title,
    eyebrow: local?.eyebrow ?? "Collection",
    description: local?.description ?? sc.description,
    longDescription: local?.longDescription ?? sc.description,
    image: local?.image ?? (sc.image ? { src: sc.image.url, alt: sc.image.altText ?? sc.title, width: sc.image.width, height: sc.image.height } : { src: "/images/campaign/collection-all.webp", alt: sc.title, width: 2400, height: 1100 }),
    seo: { title: local?.seo.title ?? sc.seo.title ?? sc.title, description: local?.seo.description ?? sc.seo.description ?? sc.description.slice(0, 155) },
    rule: local?.rule ?? {},
    fromShopify: true,
  };
}

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_/]+/g, "-");
const money = (m: SMoney) => ({ amount: Math.round(parseFloat(m.amount) * 100), currencyCode: m.currencyCode });
const lines = (v?: string) => (v ? v.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : []);

function roleFromAlt(alt: string, index: number): ImageRole {
  if (/#model/i.test(alt)) return "model";
  if (/#back/i.test(alt)) return "render-back";
  if (/#detail/i.test(alt)) return "detail";
  if (/#lifestyle|#editorial/i.test(alt)) return "lifestyle";
  if (/#angle/i.test(alt)) return "render-angle";
  return index === 0 ? "render-front" : "model";
}

function mapProduct(p: SProduct): Product {
  const meta = Object.fromEntries(p.metafields.filter(Boolean).map((m) => [m!.key, m!.value]));
  const colorOpt = p.options.find((o) => /colou?r/i.test(o.name));
  const sizeOpt = p.options.find((o) => /size/i.test(o.name));
  let swatches: Record<string, string> = {};
  try {
    swatches = meta.color_swatches ? JSON.parse(meta.color_swatches) : {};
  } catch {}
  const colorNames = colorOpt?.optionValues.map((v) => v.name) ?? ["Default"];
  const colors: ProductColor[] = colorNames.map((name) => {
    const slug = slugify(name);
    const mine = p.images.nodes.filter((img) => (img.altText ?? "").toLowerCase().includes(`#${slug}`));
    const pool = mine.length ? mine : p.images.nodes.filter((img) => !/#[a-z]+-?[a-z]*/i.test(img.altText ?? "") || colorNames.length === 1);
    const imgs: ProductImage[] = (pool.length ? pool : p.images.nodes).map((img, i) => ({
      src: img.url,
      alt: (img.altText ?? p.title).replace(/\s*#[\w-]+/g, "").trim() || p.title,
      width: img.width,
      height: img.height,
      role: roleFromAlt(img.altText ?? "", i),
      rendered: /render/i.test(img.altText ?? ""),
    }));
    const optVal = colorOpt?.optionValues.find((v) => v.name === name);
    return { name, slug, swatch: optVal?.swatch?.color ?? swatches[name] ?? "#B5A795", images: imgs };
  });
  const collection: CollectionHandle =
    p.collections.nodes.some((c) => c.handle === "sets") || /set/i.test(p.productType) ? "sets" : "denim";
  const variants = p.variants.nodes.map((v) => {
    const c = v.selectedOptions.find((o) => /colou?r/i.test(o.name))?.value ?? "Default";
    const s = v.selectedOptions.find((o) => /size/i.test(o.name))?.value ?? "One size";
    return {
      id: v.id,
      sku: v.sku,
      color: slugify(c),
      size: s,
      price: money(v.price),
      compareAtPrice: v.compareAtPrice ? money(v.compareAtPrice) : undefined,
      available: v.availableForSale,
      quantityAvailable: v.quantityAvailable ?? (v.availableForSale ? 10 : 0),
    };
  });
  const sizes = sizeOpt?.optionValues.map((v) => v.name) ?? ["One size"];
  const compare = p.compareAtPriceRange.minVariantPrice;
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    subtitle: meta.subtitle ?? p.productType,
    collection,
    description: p.description,
    highlights: lines(meta.highlights),
    composition: meta.composition ?? "",
    fit: lines(meta.fit),
    care: lines(meta.care),
    price: money(p.priceRange.minVariantPrice),
    compareAtPrice: parseFloat(compare.amount) > 0 ? money(compare) : undefined,
    sizes,
    sizeSystem: sizes.every((s) => /^\d+$/.test(s)) ? "waist" : "alpha",
    colors,
    variants,
    tags: p.tags,
    isNew: meta.new === "true" || p.tags.map((t) => t.toLowerCase()).includes("new"),
    featuredRank: meta.featured_rank ? Number(meta.featured_rank) : 50,
    createdAt: p.createdAt,
    model3d: meta.model_3d ? { src: meta.model_3d, kind: collection === "sets" ? "set" : "jeans" } : undefined,
    completeTheLook: (meta.complete_the_look ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    seo: { title: p.seo.title ?? p.title, description: p.seo.description ?? p.description.slice(0, 155) },
    collections: p.collections.nodes.map((c) => c.handle),
  };
}

export const shopify = {
  async products(): Promise<Product[]> {
    const out: Product[] = [];
    let after: string | null = null;
    for (let page = 0; page < 10; page++) {
      const data: { products: { nodes: SProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string } } } = await shopifyFetch(
        `${PRODUCT_FIELDS} query Products($after: String) { products(first: 100, after: $after) { nodes { ...P } pageInfo { hasNextPage endCursor } } }`,
        { after },
      );
      out.push(...data.products.nodes.map(mapProduct));
      if (!data.products.pageInfo.hasNextPage) break;
      after = data.products.pageInfo.endCursor;
    }
    return out;
  },

  /** Published Shopify collections (title, description, image, SEO). */
  async collections(): Promise<SCollection[]> {
    const data = await shopifyFetch<{ collections: { nodes: SCollection[] } }>(
      `query { collections(first: 100) { nodes { handle title description seo { title description } image { url altText width height } } } }`,
    );
    return data.collections.nodes;
  },

  /** Live price and stock for bag lines (variants that no longer exist come back as null). */
  async variants(ids: string[]): Promise<(LiveVariant | null)[]> {
    const data = await shopifyFetch<{ nodes: (SVariantNode | null)[] }>(
      `query V($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { id availableForSale quantityAvailable price { amount currencyCode } compareAtPrice { amount currencyCode } product { handle title } } } }`,
      { ids },
    );
    return data.nodes.map((n) =>
      n && n.id
        ? { id: n.id, available: n.availableForSale, quantityAvailable: n.quantityAvailable ?? (n.availableForSale ? 10 : 0), price: money(n.price).amount, compareAt: n.compareAtPrice ? money(n.compareAtPrice).amount : undefined, handle: n.product.handle }
        : null,
    );
  },

  /** Null once the cart has been checked out (Shopify then no longer returns it). */
  async cartExists(cartId: string): Promise<boolean> {
    const data = await shopifyFetch<{ cart: { id: string } | null }>(`query C($id: ID!) { cart(id: $id) { id } }`, { id: cartId });
    return !!data.cart;
  },

  /** Creates a Shopify cart and returns the hosted checkout URL. */
  async checkout(lines: CheckoutLine[], countryCode?: string, discountCode?: string): Promise<{ url: string; cartId: string }> {
    const data = await shopifyFetch<{
      cartCreate: { cart: { id: string; checkoutUrl: string } | null; userErrors: { message: string }[]; warnings?: { message: string }[] };
    }>(
      `mutation Cart($input: CartInput!, $country: CountryCode) @inContext(country: $country) {
        cartCreate(input: $input) { cart { id checkoutUrl } userErrors { message } warnings { message } }
      }`,
      {
        country: countryCode ?? null,
        input: {
          lines: lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
          buyerIdentity: countryCode ? { countryCode } : undefined,
          discountCodes: discountCode ? [discountCode] : undefined,
        },
      },
    );
    if (data.cartCreate.userErrors.length || !data.cartCreate.cart) {
      throw new Error(data.cartCreate.userErrors.map((e) => e.message).join("; ") || "Unable to create checkout");
    }
    return { url: data.cartCreate.cart.checkoutUrl, cartId: data.cartCreate.cart.id };
  },
};
