/**
 * Storefront data access. Every read is cached with `use cache` so pages are
 * prerendered and served from the CDN; Shopify webhooks can revalidate the
 * `products` tag via /api/revalidate.
 */
import { cacheLife, cacheTag } from "next/cache";
import { commerceProvider } from "@/lib/config";
import { COLLECTIONS } from "@/data/collections";
import { local } from "./local";
import { mergeCollection, shopify } from "./shopify";
import type { Collection, Product } from "./types";

export type { Product, Collection } from "./types";

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  // With Shopify connected, Shopify is the only source of products: no fallback
  // to the local catalogue (its variant IDs could not be checked out). If
  // Shopify is briefly unreachable the previously cached catalogue keeps serving.
  if (commerceProvider() === "shopify") return shopify.products();
  return local.products();
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  const all = await getProducts();
  return all.find((p) => p.handle === handle);
}

/**
 * Collections. With Shopify, every published Shopify collection is available
 * (membership managed in Shopify); local definitions supply editorial copy and
 * keep "all", "denim", "sets" and "new-arrivals" working by rule.
 */
export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "collections");
  if (commerceProvider() !== "shopify") return COLLECTIONS;
  const remote = await shopify.collections();
  const merged = remote.filter((r) => r.handle !== "frontpage").map((r) => mergeCollection(r, COLLECTIONS.find((c) => c.handle === r.handle)));
  return [...COLLECTIONS.filter((c) => !merged.some((m) => m.handle === c.handle)), ...merged];
}

export async function getCollection(handle: string): Promise<Collection | undefined> {
  return (await getCollections()).find((c) => c.handle === handle);
}

export function inCollection(p: Product, c: Collection) {
  if (c.handle === "all") return true;
  if (c.fromShopify) return !!p.collections?.includes(c.handle);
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
  if (c.rule.handles && !c.fromShopify) return list.sort((a, b) => c.rule.handles!.indexOf(a.handle) - c.rule.handles!.indexOf(b.handle));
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
