import type { Product } from "./types";

/** Minimal product payload for cards & quick add (keeps client bundles small). */
export interface CardProduct {
  handle: string;
  title: string;
  subtitle: string;
  collection: string;
  price: number;
  compareAt?: number;
  isNew: boolean;
  sizes: string[];
  createdAt: string;
  featuredRank: number;
  colors: { name: string; slug: string; swatch: string; front: string; frontAlt: string; hover?: string; hoverAlt?: string; gallery: string[] }[];
  variants: { id: string; color: string; size: string; available: boolean; qty: number; price: number }[];
}

export function toCard(p: Product): CardProduct {
  return {
    handle: p.handle,
    title: p.title,
    subtitle: p.subtitle,
    collection: p.collection,
    price: p.price.amount,
    compareAt: p.compareAtPrice?.amount,
    isNew: p.isNew,
    sizes: p.sizes,
    createdAt: p.createdAt,
    featuredRank: p.featuredRank,
    colors: p.colors.map((c) => {
      const hover = c.images.find((i) => i.role === "model") ?? c.images.find((i) => i.role === "render-angle") ?? c.images[1];
      return { name: c.name, slug: c.slug, swatch: c.swatch, front: c.images[0]?.src ?? "", frontAlt: c.images[0]?.alt ?? p.title, hover: hover?.src, hoverAlt: hover?.alt, gallery: c.images.slice(0, 5).map((i) => i.src) };
    }),
    variants: p.variants.map((v) => ({ id: v.id, color: v.color, size: v.size, available: v.available, qty: v.quantityAvailable, price: v.price.amount })),
  };
}
