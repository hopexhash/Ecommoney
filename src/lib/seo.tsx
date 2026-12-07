import { SITE } from "@/lib/config";
import type { Product } from "@/lib/commerce/types";

export function absUrl(path: string) {
  return path.startsWith("http") ? path : `${SITE.url}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is escaped for </script> safety
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: "BAGDATLI",
    url: SITE.url,
    logo: absUrl("/brand/bagdatli-lockup-dark.png"),
    slogan: SITE.tagline,
    description: SITE.description,
    ...(SITE.email ? { email: SITE.email } : {}),
    sameAs: Object.values(SITE.social).filter(Boolean),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: "BAGDATLI",
    url: SITE.url,
    publisher: { "@id": `${SITE.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absUrl(it.path) })),
  };
}

export function productLd(p: Product) {
  const url = absUrl(`/products/${p.handle}`);
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    "@id": `${url}#product`,
    name: p.title,
    description: p.description,
    url,
    brand: { "@type": "Brand", name: "BAGDATLI" },
    productGroupID: p.handle,
    variesBy: ["https://schema.org/color", "https://schema.org/size"],
    material: p.composition || undefined,
    image: p.colors.flatMap((c) => c.images.slice(0, 2).map((i) => absUrl(i.src))),
    audience: { "@type": "PeopleAudience", suggestedGender: "male" },
    hasVariant: p.variants.map((v) => {
      const color = p.colors.find((c) => c.slug === v.color);
      return {
        "@type": "Product",
        sku: v.sku,
        name: `${p.title} — ${color?.name ?? v.color}, ${v.size}`,
        color: color?.name,
        size: v.size,
        image: color?.images[0] ? absUrl(color.images[0].src) : undefined,
        offers: {
          "@type": "Offer",
          url: `${url}?color=${v.color}&size=${encodeURIComponent(v.size)}`,
          priceCurrency: v.price.currencyCode,
          price: (v.price.amount / 100).toFixed(2),
          availability: v.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "NL" },
            shippingRate: { "@type": "MonetaryAmount", value: v.price.amount >= 15000 ? 0 : 4.95, currency: "EUR" },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
              transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
            },
          },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "NL",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 30,
            returnMethod: "https://schema.org/ReturnByMail",
          },
        },
      };
    }),
  };
}

export function itemListLd(products: Product[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url: absUrl(path),
    itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/products/${p.handle}`), name: p.title })),
  };
}
