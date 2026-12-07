import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  // While the pre-launch password gate is active, keep the whole site out of search engines.
  if (process.env.SITE_PASSWORD) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/cart", "/checkout/", "/account", "/search"] }],
    sitemap: absUrl("/sitemap.xml"),
  };
}
