/**
 * Editable storefront settings.
 *
 * The announcement bar is managed in Shopify Admin → Settings → Custom data →
 * Shop metafields: namespace "bagdatli", key "announcement" (single line text,
 * exposed to the Storefront API). Without Shopify, set ANNOUNCEMENT_TEXT.
 * Shopify webhooks (or the "settings" cache tag) refresh it.
 */
import { cacheLife, cacheTag } from "next/cache";
import { commerceProvider } from "@/lib/config";
import { shopifyFetch } from "@/lib/commerce/shopify";
import { getDictionary } from "@/lib/i18n/config";

export interface SiteSettings {
  announcement: string;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const fallback = process.env.ANNOUNCEMENT_TEXT?.trim() || getDictionary().announcement;
  if (commerceProvider() === "shopify") {
    try {
      const data = await shopifyFetch<{ shop: { announcement: { value: string } | null } }>(
        `query { shop { announcement: metafield(namespace: "bagdatli", key: "announcement") { value } } }`,
      );
      const value = data.shop.announcement?.value?.trim();
      if (value) return { announcement: value };
    } catch (e) {
      console.error("[settings] Could not read announcement from Shopify:", (e as Error).message);
    }
  }
  return { announcement: fallback };
}
