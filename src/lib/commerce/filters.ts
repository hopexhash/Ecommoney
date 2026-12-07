import type { CardProduct } from "./card";

export const COLOR_FAMILIES: { name: string; swatch: string; match: RegExp }[] = [
  { name: "Blue", swatch: "#3B4A68", match: /indigo|stone|vintage|sun-faded|midnight|blue/ },
  { name: "Black", swatch: "#1B1B1C", match: /black/ },
  { name: "Grey", swatch: "#8E8D8A", match: /grey|gray|charcoal/ },
  { name: "Brown", swatch: "#3D2F28", match: /espresso|taupe|brown/ },
  { name: "Neutral", swatch: "#E3DBCB", match: /ecru|oat|cream|ivory|sand|beige/ },
];

export function familyOf(slug: string) {
  return COLOR_FAMILIES.find((f) => f.match.test(slug))?.name ?? "Neutral";
}

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export interface FilterState {
  sizes: string[];
  colors: string[];
  min?: number;
  max?: number;
  inStock: boolean;
  sort: SortKey;
}

export function parseFilters(sp: URLSearchParams): FilterState {
  const list = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
  const num = (k: string) => (sp.get(k) ? Number(sp.get(k)) : undefined);
  const sort = (sp.get("sort") as SortKey) ?? "featured";
  return { sizes: list("size"), colors: list("color"), min: num("min"), max: num("max"), inStock: sp.get("stock") === "1", sort: ["featured", "newest", "price-asc", "price-desc"].includes(sort) ? sort : "featured" };
}

export function serializeFilters(f: FilterState): string {
  const sp = new URLSearchParams();
  if (f.sizes.length) sp.set("size", f.sizes.join(","));
  if (f.colors.length) sp.set("color", f.colors.join(","));
  if (f.min !== undefined) sp.set("min", String(f.min));
  if (f.max !== undefined) sp.set("max", String(f.max));
  if (f.inStock) sp.set("stock", "1");
  if (f.sort !== "featured") sp.set("sort", f.sort);
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function applyFilters(products: CardProduct[], f: FilterState): CardProduct[] {
  let out = products.filter((p) => {
    const price = p.price / 100;
    if (f.min !== undefined && price < f.min) return false;
    if (f.max !== undefined && price > f.max) return false;
    const colorOk = !f.colors.length || p.colors.some((c) => f.colors.includes(familyOf(c.slug)));
    if (!colorOk) return false;
    if (f.sizes.length || f.inStock) {
      const ok = p.variants.some(
        (v) =>
          (!f.sizes.length || f.sizes.includes(v.size)) &&
          (!f.colors.length || f.colors.includes(familyOf(v.color))) &&
          (!f.inStock || v.available),
      );
      if (!ok) return false;
    }
    return true;
  });
  out = [...out].sort((a, b) => {
    switch (f.sort) {
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      default:
        return a.featuredRank - b.featuredRank || a.collection.localeCompare(b.collection);
    }
  });
  return out;
}

/** When colour filters are active, show the first matching colourway on cards. */
export function preferredColor(p: CardProduct, f: FilterState) {
  if (!f.colors.length) return undefined;
  return p.colors.find((c) => f.colors.includes(familyOf(c.slug)))?.slug;
}
