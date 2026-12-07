/**
 * Local commerce provider: turns the launch catalogue into storefront products.
 * Image paths follow the render pipeline's output convention so manufacturer
 * photography can replace any file 1:1, or be managed in Shopify instead.
 */
import { ALPHA_SIZES, RAW_PRODUCTS, WAIST_SIZES, type RawProduct } from "@/data/catalog";
import type { Collection, Product, ProductColor, ProductImage, ProductVariant } from "./types";
import { COLLECTIONS } from "@/data/collections";

const RENDER_W = 1600;
const RENDER_H = 2000;

function images(p: RawProduct, colorSlug: string, colorName: string): ProductImage[] {
  const base = `/images/products/${p.handle}/${colorSlug}`;
  const name = p.title.replace(/^MASAL\s+/, "");
  const kind = p.collection === "denim" ? "jeans" : "matching set";
  return [
    { role: "render-front", src: `${base}/front.webp`, alt: `${name} in ${colorName} — front view, 3D render of the ${kind}`, width: RENDER_W, height: RENDER_H, rendered: true },
    { role: "render-angle", src: `${base}/angle.webp`, alt: `${name} in ${colorName} — three-quarter view, 3D render`, width: RENDER_W, height: RENDER_H, rendered: true },
    { role: "render-back", src: `${base}/back.webp`, alt: `${name} in ${colorName} — back view, 3D render`, width: RENDER_W, height: RENDER_H, rendered: true },
    { role: "detail", src: `${base}/detail.webp`, alt: `${name} in ${colorName} — close-up of fabric, stitching and hardware, 3D render`, width: RENDER_W, height: RENDER_H, rendered: true },
    { role: "lifestyle", src: `${base}/still-life.webp`, alt: `${name} in ${colorName} folded on a travertine plinth in natural light, 3D render`, width: RENDER_W, height: RENDER_H, rendered: true },
  ];
}

const DEFAULT_STOCK = 12;

function toProduct(p: RawProduct): Product {
  const sizes = p.collection === "denim" ? WAIST_SIZES : ALPHA_SIZES;
  const price = { amount: p.price * 100, currencyCode: "EUR" };
  const colors: ProductColor[] = p.colors.map((c) => ({
    name: c.name,
    slug: c.slug,
    swatch: c.swatch,
    images: images(p, c.slug, c.name),
    colorway: c.colorway,
    textures:
      p.garment.type === "jeans"
        ? { main: `/models/${p.handle}/${c.slug}` }
        : { top: `/models/${p.handle}/${c.slug}`, bottom: `/models/${p.handle}/${c.slug}` },
  }));
  const variants: ProductVariant[] = [];
  for (const c of p.colors) {
    for (const size of sizes) {
      const qty = c.stock?.[size] ?? DEFAULT_STOCK;
      const sku = `MSL-${p.handle.split("-").map((w) => w[0]).join("").toUpperCase()}-${c.slug.slice(0, 3).toUpperCase()}-${size}`;
      variants.push({
        id: `${p.handle}:${c.slug}:${size}`,
        sku,
        color: c.slug,
        size,
        price,
        available: qty > 0,
        quantityAvailable: qty,
      });
    }
  }
  return {
    id: p.handle,
    handle: p.handle,
    title: p.title,
    subtitle: p.subtitle,
    collection: p.collection,
    description: p.description,
    highlights: p.highlights,
    composition: p.composition,
    fit: p.fit,
    care: p.care,
    price,
    sizes,
    sizeSystem: p.collection === "denim" ? "waist" : "alpha",
    colors,
    variants,
    tags: [p.collection, ...(p.isNew ? ["new"] : [])],
    isNew: !!p.isNew,
    featuredRank: p.featuredRank,
    createdAt: p.createdAt,
    model3d: { src: `/models/${p.handle}.glb`, kind: p.garment.type },
    completeTheLook: p.completeTheLook,
    seo: p.seo,
    garment: p.garment,
  };
}

let cache: Product[] | null = null;

export const local = {
  async products(): Promise<Product[]> {
    cache ??= RAW_PRODUCTS.map(toProduct);
    return cache;
  },
  async collections(): Promise<Collection[]> {
    return COLLECTIONS;
  },
};

/** Look up a variant's authoritative price & availability (used by checkout). */
export async function localVariant(id: string) {
  const products = await local.products();
  for (const p of products) {
    const v = p.variants.find((x) => x.id === id);
    if (v) return { product: p, variant: v };
  }
  return null;
}
