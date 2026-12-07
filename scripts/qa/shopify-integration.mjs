// End-to-end test of the Shopify integration against scripts/qa/shopify-mock.mjs.
// Build and start the site with:
//   SHOPIFY_STORE_DOMAIN=mock.myshopify.com SHOPIFY_STOREFRONT_ACCESS_TOKEN=test-token
//   SHOPIFY_STOREFRONT_ENDPOINT=http://localhost:4005/graphql SHOPIFY_WEBHOOK_SECRET=test-secret
// (add RATE_LIMIT_DISABLED=1 to run it repeatedly), then: BASE_URL=http://localhost:3106 node scripts/qa/shopify-integration.mjs
import path from "node:path";
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3106";
const MOCK = "http://localhost:4005";
const SECRET = process.env.SHOPIFY_WEBHOOK_SECRET ?? "test-secret";
let failed = 0;
async function step(name, fn) {
  const t = Date.now();
  try { await fn(); console.log(`✓ ${name} (${Date.now() - t}ms)`); }
  catch (e) { failed++; console.log(`✗ ${name}\n    ${e.message.split("\n")[0]}`); }
}
const pickSize = (p, v) => p.locator(`label:has(input[name="size"][value="${v}"]):visible`).first().click();
const assert = (c, m) => { if (!c) throw new Error(m); };
const post = (url, body, headers = {}) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const browser = await chromium.launch();

await step("Catalogue and collections come from Shopify (new product + new collection)", async () => {
  const page = await (await browser.newContext()).newPage();
  await page.goto(BASE + "/collections/all");
  await page.locator("main article h3").first().waitFor();
  const names = await page.locator("main article h3").allInnerTexts();
  assert(names.length === 3, `expected 3 Shopify products, got ${names.length}`);
  assert(names.some((n) => /linen overshirt/i.test(n)), "Shopify-only product missing");
  await page.goto(BASE + "/collections/summer-edit");
  await page.locator("main article h3").first().waitFor();
  assert((await page.locator("main article h3").allInnerTexts()).join(" ").match(/linen/i), "Shopify-only collection empty");
  await page.close();
});

await step("Product page: variants, SKU, sold-out size disabled, price from Shopify", async () => {
  const page = await (await browser.newContext()).newPage();
  await page.goto(BASE + "/products/essential-straight-denim");
  await page.locator('input[name="size"][value="34"]').first().waitFor({ state: "attached" });
  assert(await page.locator('input[name="size"][value="34"]').first().isDisabled(), "sold-out size 34 should be disabled");
  await pickSize(page, "32");
  await page.getByText(/Ref\. ESSENT-IND-32/).waitFor();
  assert((await page.locator("main").innerText()).includes("€159"), "price €159 missing");
  await page.close();
});

let ctx, page;
await step("Add to bag, quantity, bag uses Shopify variant IDs", async () => {
  ctx = await browser.newContext(); page = await ctx.newPage();
  await page.goto(BASE + "/products/essential-straight-denim");
  await pickSize(page, "32");
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.getByRole("button", { name: /^add to bag$/i }).click();
  await page.getByRole("dialog", { name: /bag/i }).waitFor();
  const lines = await page.evaluate(() => JSON.parse(localStorage.getItem("bagdatli:store:v1")).lines);
  assert(lines.length === 1 && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(lines[0].variantId) && lines[0].quantity === 2, "bag line wrong: " + JSON.stringify(lines));
});

await step("Bag never trusts stored prices: tampered price corrected from Shopify", async () => {
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("bagdatli:store:v1")); s.lines[0].price = 100; localStorage.setItem("bagdatli:store:v1", JSON.stringify(s)); });
  await page.goto(BASE + "/cart");
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("bagdatli:store:v1")).lines[0].price === 15900, null, { timeout: 8000 });
});

await step("Checkout creates a Shopify cart with the right variants and redirects to Shopify checkout", async () => {
  await page.getByRole("button", { name: /proceed to checkout/i }).click();
  await page.waitForURL(/localhost:4005\/checkouts\//, { timeout: 15000 });
  const carts = await (await fetch(MOCK + "/_carts")).json();
  const [id, cart] = carts.at(-1);
  assert(cart.lines.length === 1 && cart.lines[0].quantity === 2 && /ProductVariant/.test(cart.lines[0].merchandiseId), "cart lines wrong: " + JSON.stringify(cart.lines));
  assert(cart.country === "NL", "country context missing");
  globalThis.cartId = id;
});

await step("After the order completes on Shopify, returning to the site empties the bag", async () => {
  await post(MOCK + "/_complete", { cartId: globalThis.cartId });
  await page.goto(BASE + "/");
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("bagdatli:store:v1")).lines.length === 0, null, { timeout: 8000 });
  await ctx.close();
});

await step("Checkout API rejects unknown / non-Shopify variants and sold-out stock", async () => {
  let r = await post(BASE + "/api/checkout", { lines: [{ variantId: "local-variant-1", quantity: 1 }] });
  assert(r.status === 409, `non-GID variant → ${r.status}`);
  r = await post(BASE + "/api/checkout", { lines: [{ variantId: "gid://shopify/ProductVariant/999999", quantity: 1 }] });
  assert(r.status === 409, `unknown variant → ${r.status}`);
  const soldOut = (await (await post(MOCK + "/graphql", { query: "{ products(first:1){nodes{id}} }" }, { "Shopify-Storefront-Private-Token": "test-token" })).json()).data.products.nodes[0].variants.nodes.find((v) => !v.availableForSale);
  r = await post(BASE + "/api/checkout", { lines: [{ variantId: soldOut.id, quantity: 1 }] });
  assert(r.status === 409, `sold-out variant → ${r.status}`);
  r = await post(BASE + "/api/checkout", "{not json");
  assert(r.status === 400, `invalid JSON → ${r.status}`);
});

await step("Sold-out item already in a bag is removed when the bag opens", async () => {
  const c = await browser.newContext(); const p = await c.newPage();
  await p.goto(BASE + "/");
  const soldOut = (await (await post(MOCK + "/graphql", { query: "{ products(first:1){nodes{id}} }" }, { "Shopify-Storefront-Private-Token": "test-token" })).json()).data.products.nodes[0].variants.nodes.find((v) => !v.availableForSale);
  await p.evaluate((id) => localStorage.setItem("bagdatli:store:v1", JSON.stringify({ country: "NL", lines: [{ variantId: id, handle: "essential-straight-denim", title: "Essential Straight Denim", color: "indigo", colorName: "Indigo", size: "34", price: 15900, image: "/images/products/essential-straight-denim/indigo-rinse/front.webp", quantity: 1, maxQuantity: 5 }] })), soldOut.id);
  await p.reload();
  await p.getByRole("button", { name: /shopping bag/i }).click();
  await p.getByText(/sold out and was removed/i).waitFor({ timeout: 8000 });
  await c.close();
});

await step("Webhooks: bad signature rejected; signed product update refreshes the site", async () => {
  let r = await post(BASE + "/api/webhooks/shopify", { id: 1 }, { "X-Shopify-Hmac-Sha256": "bad", "X-Shopify-Topic": "products/update" });
  assert(r.status === 401, `unsigned webhook → ${r.status}`);
  await post(MOCK + "/_set-price", { handle: "linen-overshirt", amount: 189 });
  const body = JSON.stringify({ id: 3 });
  const sig = createHmac("sha256", SECRET).update(body).digest("base64");
  r = await post(BASE + "/api/webhooks/shopify", body, { "X-Shopify-Hmac-Sha256": sig, "X-Shopify-Topic": "products/update", "X-Shopify-Webhook-Id": "w-1" });
  assert(r.status === 200, `signed webhook → ${r.status}`);
  const dup = await (await post(BASE + "/api/webhooks/shopify", body, { "X-Shopify-Hmac-Sha256": sig, "X-Shopify-Topic": "products/update", "X-Shopify-Webhook-Id": "w-1" })).json();
  assert(dup.duplicate, "duplicate delivery not detected");
  const o = JSON.stringify({ id: 555, email: "x@example.com" });
  r = await post(BASE + "/api/webhooks/shopify", o, { "X-Shopify-Hmac-Sha256": createHmac("sha256", SECRET).update(o).digest("base64"), "X-Shopify-Topic": "orders/paid", "X-Shopify-Webhook-Id": "w-2" });
  assert(r.status === 200, `orders/paid → ${r.status}`);
  let ok = false;
  for (let i = 0; i < 10 && !ok; i++) {
    await new Promise((res) => setTimeout(res, 1000));
    ok = (await (await fetch(BASE + "/products/linen-overshirt")).text()).includes("€189");
  }
  assert(ok, "price change did not reach the product page after the webhook");
});

await step("Mobile: add to bag and reach Shopify checkout", async () => {
  const c = await browser.newContext({ ...devices["iPhone 13"] }); const p = await c.newPage();
  await p.goto(BASE + "/products/signature-essential-set");
  await pickSize(p, "M");
  await p.getByRole("button", { name: /^add to bag$/i }).first().click();
  const dlg = p.getByRole("dialog", { name: /bag/i }); await dlg.waitFor();
  await dlg.getByRole("button", { name: /proceed to checkout/i }).click();
  await p.waitForURL(/localhost:4005\/checkouts\//, { timeout: 15000 });
  await c.close();
});

await browser.close();
console.log(failed ? `\n${failed} failing` : "\nAll Shopify integration checks passed");
process.exit(failed ? 1 : 0);
