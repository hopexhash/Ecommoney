import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/commerce";
import { ARTICLES } from "@/data/journal";
import { absUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  const pages = ["", "/about", "/journal", "/contact", "/faq", "/shipping", "/returns", "/size-guide", "/track-order", "/privacy", "/cookies", "/terms"];
  return [
    ...pages.map((p) => ({ url: absUrl(p || "/"), changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.5 })),
    ...collections.map((c) => ({ url: absUrl(`/collections/${c.handle}`), changeFrequency: "weekly" as const, priority: 0.9 })),
    ...products.map((p) => ({
      url: absUrl(`/products/${p.handle}`),
      lastModified: p.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: p.colors.map((c) => absUrl(c.images[0].src)),
    })),
    ...ARTICLES.map((a) => ({ url: absUrl(`/journal/${a.slug}`), lastModified: a.date, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
