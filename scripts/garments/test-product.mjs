// Dev: render all shots of one colourway at preview size into the scratch dir.
import { writeFileSync, mkdirSync } from "node:fs";
import { openStudio, dataUrlToBuffer } from "./studio-runner.mjs";
import { loadCatalog } from "./catalog-loader.mjs";
const [handle, ci = "0", shotsArg, outDir = process.env.OUT_DIR ?? "/tmp/bagdatli-preview"] = process.argv.slice(2);
const products = await loadCatalog();
const p = products.find((x) => x.handle === handle);
const color = p.colors[Number(ci)];
const { browser, page, font } = await openStudio();
const t = Date.now();
const shots = shotsArg ? shotsArg.split(",") : undefined;
const res = await page.evaluate((req) => window.BRAND_STUDIO.renderProduct(req), { spec: p.garment, colorway: color.colorway, font, width: 800, height: 1000, shots });
mkdirSync(outDir, { recursive: true });
for (const [k, v] of Object.entries(res)) writeFileSync(`${outDir}/${handle}-${color.slug}-${k}.png`, dataUrlToBuffer(v));
console.log("done", Object.keys(res), Date.now() - t, "ms");
await browser.close();
