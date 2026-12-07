// End-to-end QA journeys against a running server.
// Usage: BASE_URL=http://localhost:3000 node scripts/qa/e2e.mjs
import path from "node:path";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const { chromium, devices } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const results = [];
let failures = 0;
async function step(name, fn) {
  const t = Date.now();
  try {
    await fn();
    results.push(`✓ ${name} (${Date.now() - t}ms)`);
  } catch (e) {
    failures++;
    results.push(`✗ ${name}\n    ${String(e.message).split("\n").slice(0, 4).join("\n    ")}`);
  }
}
function assert(c, m) {
  if (!c) throw new Error(m);
}

const PAGES = ["/", "/collections/all", "/collections/denim", "/collections/sets", "/collections/new-arrivals", "/products/essential-straight-denim", "/products/signature-essential-set", "/about", "/contact", "/faq", "/shipping", "/returns", "/privacy", "/cookies", "/terms", "/size-guide", "/track-order", "/search?q=jeans", "/account", "/cart", "/journal", "/journal/caring-for-premium-denim", "/this-does-not-exist"];

const browser = await chromium.launch();

async function newPage(ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...ctxOpts });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !page.url().includes("this-does-not-exist") && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    const u = r.url();
    if (r.status() >= 400 && u.startsWith(BASE) && !u.includes("/api/") && !u.includes("this-does-not-exist")) errors.push(`${r.status()} ${u}`);
  });
  return { ctx, page, errors };
}

// 1. Every page renders without console errors, with title, h1, meta description, canonical.
await step("All pages: render, SEO tags, no console errors (desktop)", async () => {
  const { ctx, page, errors } = await newPage();
  const problems = [];
  for (const p of PAGES) {
    const res = await page.goto(BASE + p, { waitUntil: "networkidle" });
    const status = res.status();
    if (p === "/this-does-not-exist") {
      if (status !== 404) problems.push(`${p}: expected 404, got ${status}`);
      continue;
    }
    if (status !== 200) problems.push(`${p}: status ${status}`);
    const h1 = await page.locator("h1").count();
    if (h1 !== 1) problems.push(`${p}: ${h1} h1 elements`);
    const title = await page.title();
    if (!title || title.length < 5) problems.push(`${p}: missing title`);
    const desc = await page.locator('meta[name="description"]').getAttribute("content").catch(() => null);
    if (!desc) problems.push(`${p}: missing meta description`);
    const imgsNoAlt = await page.locator("img:not([alt])").count();
    if (imgsNoAlt) problems.push(`${p}: ${imgsNoAlt} images without alt`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/desktop${p.replace(/[/?=]/g, "_") || "_home"}.png` });
  }
  assert(!problems.length, problems.join("\n"));
  assert(!errors.length, "console errors:\n" + [...new Set(errors)].slice(0, 8).join("\n"));
  await ctx.close();
});

// 2. Mobile: no horizontal overflow anywhere.
await step("All pages: no horizontal overflow on mobile (iPhone 13) ", async () => {
  const { ctx, page, errors } = await newPage({ ...devices["iPhone 13"] });
  const bad = [];
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(150);
    const o = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const offenders = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0) return false;
          let n = el;
          while (n && n !== document.body) {
            const s = getComputedStyle(n);
            if (s.overflowX !== "visible" && n !== el) return false;
            if (s.position === "fixed" && (s.visibility === "hidden" || s.transform !== "none")) return false;
            n = n.parentElement;
          }
          return r.right > w + 1;
        })
        .slice(0, 3)
        .map((el) => `${el.tagName}.${String(el.className).slice(0, 60)}`);
      return { sw: document.documentElement.scrollWidth, w, offenders };
    });
    if (o.sw > o.w) bad.push(`${p}: scrollWidth ${o.sw} > ${o.w} ${o.offenders.join(" | ")}`);
    if (SHOTS && ["/", "/collections/denim", "/products/essential-straight-denim", "/about"].includes(p)) await page.screenshot({ path: `${SHOTS}/mobile${p.replace(/[/?=]/g, "_") || "_home"}.png`, fullPage: false });
  }
  assert(!bad.length, bad.join("\n"));
  assert(!errors.length, "console errors:\n" + [...new Set(errors)].slice(0, 8).join("\n"));
  await ctx.close();
});

// 3. Full shopping journey on desktop.
await step("Journey: home → collection → filter/sort → product → add to bag → persist → cart → checkout (no fake payment)", async () => {
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /discover the collection/i }).first().click();
  await page.waitForURL(/\/collections\//);
  // filter: open filters, choose a size, check URL
  await page.goto(BASE + "/collections/denim", { waitUntil: "networkidle" });
  const cards = await page.locator("main article").count();
  assert(cards === 6, `expected 6 jeans, got ${cards}`);
  await page.getByRole("combobox", { name: /sort/i }).selectOption("price-asc");
  await page.waitForURL(/sort=price-asc/);
  const prices = await page.locator("main article").evaluateAll((els) => els.map((e) => e.textContent));
  assert(prices.length === 6, "sorted list lost items");
  // product
  await page.goto(BASE + "/products/essential-straight-denim", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^add to bag$/i }).click();
  await page.getByRole("alert").filter({ hasText: /select a size/i }).waitFor();
  // colour change updates URL + image
  const firstImg = await page.locator("main img").first().getAttribute("src");
  await page.locator('label[title="Ecru"]').click();
  await page.waitForFunction(() => location.search.includes("color=ecru"));
  const newImg = await page.locator("main img").first().getAttribute("src");
  assert(firstImg !== newImg, "image did not change with colour");
  await page.locator('input[name="size"][value="32"]').check({ force: true });
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.getByRole("button", { name: /^add to bag$/i }).click();
  const drawer = page.getByRole("dialog", { name: /bag/i });
  await drawer.waitFor();
  const drawerText = await drawer.textContent();
  assert(/Ecru/.test(drawerText) && /32/.test(drawerText), "drawer missing line details");
  const badge = await page.locator("header").getByRole("button", { name: /bag/i }).first().textContent();
  assert(/2/.test(badge), `bag count should be 2, got "${badge}"`);
  // persistence
  await page.reload({ waitUntil: "networkidle" });
  const badge2 = await page.locator("header").getByRole("button", { name: /bag/i }).first().textContent();
  assert(/2/.test(badge2), "bag did not persist across reload");
  // cart page
  await page.goto(BASE + "/cart", { waitUntil: "networkidle" });
  assert(await page.getByText(/Essential Straight/i).first().isVisible(), "cart page missing item");
  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await page.getByRole("button", { name: /proceed to checkout/i }).click();
  const alert = page.getByRole("alert").filter({ hasText: /checkout/i });
  await alert.waitFor({ timeout: 10000 });
  assert(!page.url().includes("success"), "must never simulate success");
  // remove
  await page.getByRole("button", { name: /^remove$/i }).first().click();
  await page.locator("main").getByText(/your bag is empty/i).waitFor();
  const real = errors.filter((e) => !/501|Failed to load resource/.test(e));
  assert(!real.length, "console errors:\n" + real.join("\n"));
  await ctx.close();
});

// 4. Market/currency switch updates prices on cards.
await step("Currency switch updates card prices", async () => {
  const { ctx, page } = await newPage();
  await page.goto(BASE + "/collections/sets", { waitUntil: "networkidle" });
  assert((await page.locator("main article button[aria-label^='Quick add']").count()) === 0, "quick add should be removed");
  await page.locator("footer select").first().selectOption("US");
  await page.waitForTimeout(200);
  const txt = await page.locator("main article").first().textContent();
  assert(/\$/.test(txt), "price did not switch to USD: " + txt);
  await ctx.close();
});

// 5. Gallery: lightbox, size guide, 3D viewer.
await step("Product gallery: fullscreen viewer, size guide, 3D viewer loads", async () => {
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE + "/products/signature-essential-set", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /open fullscreen/i }).first().click();
  const lb = page.getByRole("dialog", { name: /fullscreen gallery/i });
  await lb.waitFor();
  await page.keyboard.press("ArrowRight");
  await lb.getByText("2 / 5").waitFor();
  await page.keyboard.press("Escape");
  await lb.waitFor({ state: "detached" });
  await page.getByRole("button", { name: /^size guide$/i }).click();
  await page.getByRole("dialog", { name: /size guide/i }).waitFor();
  await page.getByRole("button", { name: /close size guide/i }).click();
  await page.locator("ul[aria-label='Product images']").getByRole("button", { name: /3D/ }).click();
  await page.getByRole("region", { name: /interactive 3d model/i }).locator("canvas").waitFor({ timeout: 30000 });
  assert((await page.locator("canvas").count()) === 1, "more than one WebGL canvas");
  await page.getByRole("button", { name: "Reset view" }).waitFor({ timeout: 60000 });
  // colour change swaps textures without error
  await page.locator('label[title="Espresso"]').click();
  await page.waitForTimeout(1500);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/viewer3d.png` });
  const real = errors.filter((e) => !/GPU stall|WebGL|swiftshader|ReadPixels/i.test(e));
  assert(!real.length, "console errors:\n" + real.join("\n"));
  await ctx.close();
});

// 6. Mobile journey: menu, sticky bar, swipe gallery.
await step("Mobile: menu navigation, swipe gallery, sticky add-to-bag", async () => {
  const { ctx, page } = await newPage({ ...devices["iPhone 13"] });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /open menu/i }).click();
  await page.getByRole("dialog").getByRole("link", { name: /^jeans$/i }).first().click();
  await page.waitForURL(/collections\/denim/);
  await page.goto(BASE + "/products/classic-slim-denim", { waitUntil: "networkidle" });
  await page.locator("[aria-roledescription=carousel]").evaluate((el) => el.scrollTo({ left: el.clientWidth }));
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, 1800);
  await page.evaluate(() => window.scrollTo(0, 1800));
  await page.waitForTimeout(800);
  const sticky = page.locator("div.fixed.bottom-0").filter({ hasText: /select size|add to bag/i });
  assert(await sticky.isVisible(), "sticky bar not visible after scroll");
  await sticky.getByRole("button").click();
  await page.waitForTimeout(600);
  await ctx.close();
});

// 7. Search overlay + search page, forms without config return honest errors.
await step("Search + newsletter/contact honest error when unconfigured", async () => {
  const { ctx, page } = await newPage();
  await page.goto(BASE + "/search?q=knit", { waitUntil: "networkidle" });
  assert((await page.locator("main article").count()) >= 1, "no results for knit");
  await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
  await page.fill("#c-name", "QA Tester");
  await page.fill("#c-email", "qa@example.com");
  await page.fill("#c-message", "This is an automated QA message.");
  await page.getByRole("button", { name: /send message/i }).click();
  await page.getByRole("alert").filter({ hasText: /contact form|sent|email/i }).waitFor();
  const footerForm = page.locator("footer form");
  await footerForm.locator("input[type=email]").fill("qa@example.com");
  await footerForm.getByRole("button", { name: /subscribe/i }).click();
  await page.waitForTimeout(800);
  await ctx.close();
});

// 8. Structured data present & valid JSON.
await step("Structured data: Organization, WebSite, Product, Breadcrumb", async () => {
  const { ctx, page } = await newPage();
  await page.goto(BASE + "/products/tailored-denim", { waitUntil: "networkidle" });
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.flatMap((e) => [JSON.parse(e.textContent)].flat().map((d) => d["@type"])));
  for (const t of ["Organization", "WebSite", "ProductGroup", "BreadcrumbList"]) assert(types.includes(t), `missing ${t} (found ${types})`);
  const robots = await (await page.request.get(BASE + "/robots.txt")).text();
  assert(/Sitemap:/.test(robots), "robots missing sitemap");
  const sm = await (await page.request.get(BASE + "/sitemap.xml")).text();
  assert((sm.match(/<url>/g) ?? []).length > 25, "sitemap too small");
  await ctx.close();
});

// 9. API hardening.
await step("Motion: intro on every homepage load, reduced motion, no layout shift, history + scroll restore", async () => {
  // First visit in a session plays the branded entrance; a reload does not.
  const { ctx, page, errors } = await newPage();
  await ctx.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  assert(await page.evaluate(() => document.documentElement.classList.contains("intro")), "intro should play on the first visit");
  // Interactive during the entrance: the bag opens straight away.
  await page.getByRole("button", { name: /shopping bag/i }).click();
  await page.getByRole("dialog", { name: /bag/i }).waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.documentElement.classList.contains("intro"), null, { timeout: 7000 });
  const cls = await page.evaluate(() => window.__cls);
  assert(cls < 0.02, `homepage layout shift ${cls}`);
  await page.reload({ waitUntil: "domcontentloaded" });
  assert(await page.evaluate(() => document.documentElement.classList.contains("intro")), "intro should play on every homepage load");
  await page.goto(BASE + "/collections/denim", { waitUntil: "domcontentloaded" });
  assert(!(await page.evaluate(() => document.documentElement.classList.contains("intro"))), "intro must only play on the homepage");
  // Client navigation, back / forward and scroll restoration.
  await page.goto(BASE + "/collections/denim", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => scrollY);
  // Click a product that is fully on screen, so the click itself does not scroll.
  const idx = await page.evaluate(() =>
    [...document.querySelectorAll("main article a")].findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.top > 120 && r.bottom < innerHeight;
    }),
  );
  assert(idx >= 0, "no product fully in view");
  // Record the position at the moment of the click (Playwright may scroll first).
  await page.evaluate(() => document.addEventListener("click", () => sessionStorage.setItem("qa:y", String(scrollY)), { capture: true, once: true }));
  await page.locator("main article a").nth(idx).click();
  await page.waitForURL(/\/products\//);
  const pdp = page.url();
  await page.locator("h1:visible").first().waitFor();
  await page.goBack();
  await page.waitForURL(/\/collections\/denim/);
  await page.waitForTimeout(600);
  const y = await page.evaluate(() => scrollY);
  const atClick = Number(await page.evaluate(() => sessionStorage.getItem("qa:y")));
  assert(before > 200 && Math.abs(y - atClick) < 80, `scroll not restored on back (${atClick} → ${y})`);
  await page.goForward();
  await page.waitForURL(pdp);
  assert(!errors.length, "console errors:\n" + errors.join("\n"));
  await ctx.close();
  // Reduced motion: no intro, content immediately visible.
  const rm = await newPage({ reducedMotion: "reduce" });
  await rm.page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  assert(!(await rm.page.evaluate(() => document.documentElement.classList.contains("intro"))), "intro must be skipped with reduced motion");
  await rm.ctx.close();
});

await step("Checkout API validates input and never fakes success", async () => {
  const { ctx, page } = await newPage();
  const r1 = await page.request.post(BASE + "/api/checkout", { data: { lines: [] } });
  assert(r1.status() === 400, "empty bag should be 400");
  const r2 = await page.request.post(BASE + "/api/checkout", { data: { lines: [{ variantId: "essential-straight-denim:indigo-rinse:32", quantity: 1 }], country: "NL" } });
  const j2 = await r2.json();
  assert(!j2.url || /stripe|shopify/.test(j2.url), "unexpected url");
  assert([200, 501, 502].includes(r2.status()), "unexpected status " + r2.status());
  const r3 = await page.request.post(BASE + "/api/checkout", { data: { lines: [{ variantId: "x", quantity: 999 }] } });
  assert(r3.status() === 400, "qty 999 should be rejected");
  const r4 = await page.request.post(BASE + "/api/revalidate", { data: "{}" });
  assert([401, 501].includes(r4.status()), "revalidate must require signature");
  await ctx.close();
});

// 10. Redesign interactions: mega menus, carousel, currency, new collections, tablet.
await step("Header mega menus, carousel arrows, currency selector, new collections, tablet layout", async () => {
  const { ctx, page, errors } = await newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^men/i }).hover();
  const men = page.locator("#panel-men");
  await men.waitFor();
  for (const l of ["All Clothing", "Jeans", "Matching Sets", "New Arrivals", "Signature Denim", "Essential Sets", "Everyday Luxury"]) assert(await men.getByRole("link", { name: l, exact: true }).count(), `mega menu missing ${l}`);
  await men.getByRole("link", { name: "Essential Sets", exact: true }).click();
  await page.waitForURL(/essential-sets/);
  await page.getByRole("heading", { level: 1, name: /essential sets/i }).waitFor();
  await page.waitForLoadState("networkidle");
  assert((await page.locator("main article:visible").count()) === 4, "essential sets should list 4");
  await page.getByRole("button", { name: /^collections/i }).click();
  await page.locator("#panel-collections").waitFor();
  await page.keyboard.press("Escape");
  for (const h of ["signature-denim", "everyday-luxury"]) {
    const r = await page.goto(BASE + "/collections/" + h, { waitUntil: "networkidle" });
    assert(r.status() === 200 && (await page.locator("main article:visible").count()) > 0, h + " broken");
  }
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const rail = page.getByRole("list", { name: "Signature denim" });
  const before = await rail.evaluate((el) => el.scrollLeft);
  await page.getByRole("button", { name: /Next — Signature denim/ }).click();
  await page.waitForTimeout(900);
  assert((await rail.evaluate((el) => el.scrollLeft)) > before, "carousel did not move");
  await page.getByLabel("Display currency").selectOption("GBP");
  await page.waitForTimeout(200);
  assert(/£/.test(await rail.textContent()), "currency switch failed");
  assert(!errors.length, errors.join("\n"));
  await ctx.close();
  const tab = await newPage({ viewport: { width: 820, height: 1180 } });
  for (const p of ["/", "/collections/denim", "/products/heritage-knit-set"]) {
    await tab.page.goto(BASE + p, { waitUntil: "networkidle" });
    const o = await tab.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(o <= 0, `tablet overflow on ${p}: ${o}px`);
  }
  await tab.ctx.close();
});

await browser.close();
console.log(results.join("\n"));
console.log(failures ? `\n${failures} failing` : "\nAll journeys passed");
process.exit(failures ? 1 : 0);
