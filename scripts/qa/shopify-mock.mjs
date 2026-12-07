// Minimal stand-in for the Shopify Storefront API, used to test the Shopify
// integration end to end without a live store. Not used in production.
//   node scripts/qa/shopify-mock.mjs   (listens on :4005)
// Control endpoints: POST /_set-price {handle, amount}, POST /_complete {cartId},
// GET /_carts (carts created via cartCreate).
import http from "node:http";

const img = (src, alt) => ({ url: src, altText: alt, width: 1600, height: 2000 });
const money = (a) => ({ amount: a.toFixed(2), currencyCode: "EUR" });
let nextVariant = 1000;
function product({ id, handle, title, type, collections, colors, sizes, price, soldOut = [], images }) {
  const variants = [];
  for (const c of colors) for (const s of sizes) {
    const vid = `gid://shopify/ProductVariant/${nextVariant++}`;
    const out = soldOut.includes(`${c}/${s}`);
    variants.push({ id: vid, sku: `${handle.slice(0, 6).toUpperCase()}-${c.slice(0, 3).toUpperCase()}-${s}`, availableForSale: !out, quantityAvailable: out ? 0 : 7, selectedOptions: [{ name: "Color", value: c }, { name: "Size", value: s }], price: money(price), compareAtPrice: null, image: null });
  }
  return {
    id: `gid://shopify/Product/${id}`, handle, title, description: `${title} — synced from Shopify.`, createdAt: "2026-11-01T10:00:00Z", productType: type, tags: ["new"], availableForSale: true,
    seo: { title: null, description: null },
    collections: { nodes: collections.map((h) => ({ handle: h })) },
    options: [{ name: "Color", optionValues: colors.map((c) => ({ name: c, swatch: { color: c === "Indigo" ? "#2a3550" : "#d9cdb8" } })) }, { name: "Size", optionValues: sizes.map((s) => ({ name: s, swatch: null })) }],
    priceRange: { minVariantPrice: money(price) }, compareAtPriceRange: { minVariantPrice: money(0) },
    images: { nodes: images }, variants: { nodes: variants },
    metafields: [{ key: "subtitle", value: type === "Sets" ? "Hoodie & jogger" : "Straight leg" }, { key: "composition", value: "100% cotton" }, null, null, null, null, null, null, null, null],
  };
}
const products = [
  product({ id: 1, handle: "essential-straight-denim", title: "Essential Straight Denim", type: "Denim", collections: ["denim"], colors: ["Indigo"], sizes: ["30", "32", "34"], price: 159, soldOut: ["Indigo/34"],
    images: [img("/images/products/essential-straight-denim/indigo-rinse/front.webp", "Front #indigo"), img("/images/products/essential-straight-denim/indigo-rinse/back.webp", "Back #indigo #back")] }),
  product({ id: 2, handle: "signature-essential-set", title: "Signature Essential Set", type: "Sets", collections: ["sets"], colors: ["Oat"], sizes: ["S", "M", "L"], price: 249,
    images: [img("/images/products/signature-essential-set/oat/front.webp", "Front #oat")] }),
  product({ id: 3, handle: "linen-overshirt", title: "Linen Overshirt", type: "Sets", collections: ["summer-edit"], colors: ["Oat"], sizes: ["M", "L"], price: 179,
    images: [img("/images/products/minimalist-cotton-set/ivory/front.webp", "Front #oat")] }),
];
const collections = [
  { handle: "denim", title: "Denim", description: "Denim", seo: { title: null, description: null }, image: null },
  { handle: "sets", title: "Sets", description: "Sets", seo: { title: null, description: null }, image: null },
  { handle: "summer-edit", title: "The Summer Edit", description: "Created in Shopify.", seo: { title: null, description: null }, image: null },
];
const carts = new Map();
const variantById = () => new Map(products.flatMap((p) => p.variants.nodes.map((v) => [v.id, { v, p }])));

function handle(query, vars) {
  if (query.includes("cartCreate")) {
    const n = carts.size + 1;
    const id = `gid://shopify/Cart/mock${n}?key=k${n}`;
    carts.set(id, { lines: vars.input.lines, country: vars.country, completed: false });
    return { cartCreate: { cart: { id, checkoutUrl: `http://localhost:4005/checkouts/mock${n}` }, userErrors: [], warnings: [] } };
  }
  if (query.includes("cart(id")) { const c = carts.get(vars.id); return { cart: c && !c.completed ? { id: vars.id } : null }; }
  if (query.includes("nodes(ids")) {
    const map = variantById();
    return { nodes: vars.ids.map((id) => { const f = map.get(id); return f ? { ...f.v, product: { handle: f.p.handle, title: f.p.title } } : null; }) };
  }
  if (query.includes("products(first")) return { products: { nodes: products, pageInfo: { hasNextPage: false, endCursor: null } } };
  if (query.includes("collections(first")) return { collections: { nodes: collections } };
  if (query.includes("shop")) return { shop: { announcement: null } };
  throw new Error("Unhandled query");
}

http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
    try {
      if (req.url === "/_carts") return send(200, [...carts.entries()]);
      if (req.url === "/_set-price") { const { handle: h, amount } = JSON.parse(body); const p = products.find((x) => x.handle === h); p.priceRange.minVariantPrice = money(amount); p.variants.nodes.forEach((v) => (v.price = money(amount))); return send(200, { ok: true }); }
      if (req.url === "/_complete") { const c = carts.get(JSON.parse(body).cartId); if (c) c.completed = true; return send(200, { ok: !!c }); }
      if (req.url?.startsWith("/checkouts/")) { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<h1>Shopify checkout (mock)</h1>"); }
      const token = req.headers["shopify-storefront-private-token"] ?? req.headers["x-shopify-storefront-access-token"];
      if (token !== "test-token") return send(401, { errors: [{ message: "Unauthorized" }] });
      const { query, variables } = JSON.parse(body);
      send(200, { data: handle(query, variables ?? {}) });
    } catch (e) { send(200, { errors: [{ message: e.message }] }); }
  });
}).listen(4005, () => console.log("Shopify mock on :4005"));
