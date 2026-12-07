// Runs Lighthouse (mobile + desktop) on key pages. Usage: BASE_URL=... node scripts/qa/lighthouse.mjs
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const { chromium } = require("playwright");
const { default: lighthouse } = await import("lighthouse");
const { launch } = await import("chrome-launcher");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const pages = (process.env.PAGES ?? "/,/collections/denim,/products/essential-straight-denim,/about").split(",");
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
const rows = [];
for (const formFactor of ["mobile", "desktop"]) {
  for (const p of pages) {
    const config = formFactor === "desktop" ? (await import("lighthouse/core/config/desktop-config.js")).default : undefined;
    const r = await lighthouse(BASE + p, { port: chrome.port, output: "json", logLevel: "error" }, config);
    const c = r.lhr.categories;
    const s = (k) => Math.round(c[k].score * 100);
    const audits = r.lhr.audits;
    rows.push({ formFactor, page: p, perf: s("performance"), a11y: s("accessibility"), bp: s("best-practices"), seo: s("seo"), LCP: audits["largest-contentful-paint"].displayValue, CLS: audits["cumulative-layout-shift"].displayValue, TBT: audits["total-blocking-time"].displayValue,
      fails: Object.values(audits).filter((a) => a.score !== null && a.score < 0.9 && ["accessibility", "best-practices", "seo"].some((cat) => c[cat].auditRefs.some((ref) => ref.id === a.id && ref.weight > 0))).map((a) => a.id).join(",") });
  }
}
await chrome.kill();
console.table(rows);
