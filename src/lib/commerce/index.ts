/**
 * Storefront data access. Every read is cached with `use cache` so pages are
 * prerendered and served from the CDN; Shopify webhooks can revalidate the
 * `products` tag via /api/revalidate.
 */
import { cacheLife, cacheTag } from "next/cache";
import { commerceProvider } from "@/lib/config";
import { COLLECTIONS } from "@/data/collections";
import { local } from "./local";
import { shopify } from "./shopify";
import type { Collection, Product } from "./types";

export type { Product, Collection } from "./types";

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  if (commerceProvider() === "shopify") {
    try {
      return await shopify.products();
    } catch (e) {
      console.error("[commerce] Shopify unavailable, falling back to local catalogue:", (e as Error).message);
    }
  }
  return local.products();
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  const all = await getProducts();
  return all.find((p) => p.handle === handle);
}

export async function getCollections(): Promise<Collection[]> {
  return COLLECTIONS;
}

export async function getCollection(handle: string): Promise<Collection | undefined> {
  return COLLECTIONS.find((c) => c.handle === handle);
}

export function inCollection(p: Product, c: Collection) {
  if (c.rule.handles && !c.rule.handles.includes(p.handle)) return false;
  if (c.rule.collection && p.collection !== c.rule.collection) return false;
  if (c.rule.isNew && !p.isNew) return false;
  return true;
}

export async function getCollectionProducts(handle: string): Promise<Product[]> {
  const c = await getCollection(handle);
  if (!c) return [];
  const all = await getProducts();
  const list = all.filter((p) => inCollection(p, c));
  if (c.rule.handles) return list.sort((a, b) => c.rule.handles!.indexOf(a.handle) - c.rule.handles!.indexOf(b.handle));
  return list.sort((a, b) => a.featuredRank - b.featuredRank || (a.collection < b.collection ? -1 : 1));
}

export async function getRelated(product: Product, limit = 4): Promise<{ look: Product[]; similar: Product[] }> {
  const all = await getProducts();
  const look = product.completeTheLook.map((h) => all.find((p) => p.handle === h)).filter((p): p is Product => !!p);
  const similar = all
    .filter((p) => p.handle !== product.handle && p.collection === product.collection)
    .sort((a, b) => a.featuredRank - b.featuredRank)
    .slice(0, limit);
  return { look: look.slice(0, 2), similar };
}

/** Lightweight index for client-side search and quick add. */
export interface ProductSummary {
  handle: string;
  title: string;
  subtitle: string;
  collection: string;
  price: number;
  colors: { name: string; slug: string; swatch: string; image: string; hover?: string }[];
  isNew: boolean;
}

export function summarize(p: Product): ProductSummary {
  return {
    handle: p.handle,
    title: p.title,
    subtitle: p.subtitle,
    collection: p.collection,
    price: p.price.amount,
    isNew: p.isNew,
    colors: p.colors.map((c) => ({
      name: c.name,
      slug: c.slug,
      swatch: c.swatch,
      image: c.images[0]?.src ?? "",
      hover: c.images.find((i) => i.role === "model" || i.role === "render-angle")?.src,
    })),
  };
}
