import type { ProductSummary } from "@/lib/commerce";

const SYNONYMS: Record<string, string[]> = {
  jeans: ["denim"],
  denim: ["jeans"],
  tracksuit: ["set", "track"],
  sweatsuit: ["set", "hoodie", "jogger"],
  set: ["sets"],
  sweatpants: ["jogger", "sweatpant"],
  black: ["soft black", "washed black"],
  blue: ["indigo", "vintage", "stone"],
  brown: ["espresso"],
  white: ["ecru", "ivory", "cream"],
  beige: ["oat", "sand", "stone", "taupe", "cream"],
};

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s]/g, " ");

/** Small, dependency-free relevance search over product summaries. */
export function searchProducts(products: ProductSummary[], query: string): ProductSummary[] {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = products.map((p) => {
    const hay = norm([p.title, p.subtitle, p.collection, ...p.colors.map((c) => c.name)].join(" "));
    let score = 0;
    for (const t of terms) {
      const variants = [t, ...(SYNONYMS[t] ?? [])];
      const hit = variants.some((v) => hay.includes(v));
      if (!hit) return { p, score: -1 };
      if (norm(p.title).includes(t)) score += 3;
      score += 1;
    }
    return { p, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.p);
}
