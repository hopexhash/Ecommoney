// One-off: creates/updates the BAGDATLI catalogue in Shopify via the Admin API
// (productSet), including colour/size variants, prices, metafields and images.
//
//   SHOPIFY_STORE_DOMAIN=your-store.myshopify.com \
//   SHOPIFY_ADMIN_ACCESS_TOKEN=shpat_... \
//   ASSET_BASE_URL=https://your-domain.com \
//   node scripts/shopify/seed.mjs [--dry-run]
//
// Requires a custom app with write_products (+ write_inventory, write_publications).
// Images are imported from ASSET_BASE_URL, so deploy the site first.
// Prices, compositions and stock come from src/data/catalog.ts — confirm them first.
import { loadCatalog } from "../garments/catalog-loader.mjs";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const base = (process.env.ASSET_BASE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
const version = process.env.SHOPIFY_API_VERSION ?? "2025-10";
const dry = process.argv.includes("--dry-run");
if (!dry && (!domain || !token || !base)) {
  console.error("Set SHOPIFY_STORE_DOMAIN, SHOPIFY_ADMIN_ACCESS_TOKEN and ASSET_BASE_URL (or use --dry-run).");
  process.exit(1);
}

async function admin(query, variables) {
  const res = await fetch(`https://${domain}/admin/api/${version}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const ROLES = [["front", "render front"], ["angle", "render #angle"], ["back", "render #back"], ["detail", "render #detail"], ["still-life", "render #lifestyle"]];
const products = await loadCatalog();
const sizesFor = (p) => (p.garment.type === "jeans" ? ["28", "29", "30", "31", "32", "33", "34", "36", "38"] : ["XS", "S", "M", "L", "XL", "XXL"]);

for (const p of products) {
  const sizes = sizesFor(p);
  const files = p.colors.flatMap((c) =>
    ROLES.map(([file, tag]) => ({
      originalSource: `${base}/images/products/${p.handle}/${c.slug}/${file}.webp`,
      contentType: "IMAGE",
      alt: `${p.title} in ${c.name}, 3D ${tag} #${c.slug}`,
    })),
  );
  const input = {
    handle: p.handle,
    title: p.title,
    descriptionHtml: `<p>${p.description}</p>`,
    productType: p.garment.type === "jeans" ? "Jeans" : "Set",
    vendor: "BAGDATLI",
    status: "DRAFT", // review in Shopify Admin, then set Active
    tags: [p.garment.type === "jeans" ? "denim" : "sets", ...(p.isNew ? ["new"] : [])],
    seo: p.seo,
    productOptions: [
      { name: "Color", values: p.colors.map((c) => ({ name: c.name })) },
      { name: "Size", values: sizes.map((s) => ({ name: s })) },
    ],
    metafields: [
      ["subtitle", "single_line_text_field", p.subtitle],
      ["composition", "multi_line_text_field", p.composition],
      ["fit", "multi_line_text_field", p.fit.join("\n")],
      ["care", "multi_line_text_field", p.care.join("\n")],
      ["highlights", "multi_line_text_field", p.highlights.join("\n")],
      ["complete_the_look", "single_line_text_field", p.completeTheLook.join(",")],
      ["color_swatches", "json", JSON.stringify(Object.fromEntries(p.colors.map((c) => [c.name, c.swatch])))],
      ["new", "boolean", String(!!p.isNew)],
      ["featured_rank", "number_integer", String(p.featuredRank)],
      ["model_3d", "single_line_text_field", `/models/${p.handle}.glb`],
    ].map(([key, type, value]) => ({ namespace: "bagdatli", key, type, value })),
    files,
    variants: p.colors.flatMap((c) =>
      sizes.map((s) => ({
        optionValues: [{ optionName: "Color", name: c.name }, { optionName: "Size", name: s }],
        price: p.price.toFixed(2),
        sku: `MSL-${p.handle.split("-").map((w) => w[0]).join("").toUpperCase()}-${c.slug.toUpperCase().slice(0, 6)}-${s}`,
        inventoryPolicy: "DENY",
        taxable: true,
      })),
    ),
  };
  if (dry) {
    console.log(`[dry-run] ${p.handle}: ${input.variants.length} variants, ${files.length} images`);
    continue;
  }
  const data = await admin(
    `mutation($input: ProductSetInput!) { productSet(synchronous: true, input: $input, identifier: { handle: "${p.handle}" }) { product { id handle } userErrors { field message } } }`,
    { input },
  );
  const errs = data.productSet.userErrors;
  console.log(errs.length ? `✗ ${p.handle}: ${errs.map((e) => e.message).join("; ")}` : `✓ ${p.handle}`);
}
console.log("\nNext: set inventory quantities per location, create the 'denim' and 'sets' collections, publish to the Headless channel and set products Active.");
