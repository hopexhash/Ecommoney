/**
 * Renders the complete launch image set and 3D models from the procedural
 * garment studio.
 *
 *   npm run render:catalog                 # everything
 *   npm run render:catalog -- <handle>     # one product
 *   CONCURRENCY=2 npm run render:catalog
 *
 * Output:
 *   public/images/products/<handle>/<color>/{front,angle,back,detail,still-life}.webp
 *   public/models/<handle>.glb                 (geometry + first colourway textures)
 *   public/models/<handle>/<color>/<piece>-{front,back}.jpg   (viewer colour swaps)
 *
 * These are computer-generated renders. Replace them with manufacturer
 * photography by editing the product images in your commerce backend.
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { openStudio, dataUrlToBuffer } from "./studio-runner.mjs";
import { loadCatalog } from "./catalog-loader.mjs";

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith("--"));
const skipExisting = args.includes("--skip-existing");
const W = Number(process.env.RENDER_WIDTH ?? 1600);
const H = Math.round(W * 1.25);
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 3);

const products = (await loadCatalog()).filter((p) => !only.length || only.includes(p.handle));
const jobs = [];
for (const p of products) p.colors.forEach((c, i) => jobs.push({ p, c, i }));

const root = path.resolve(new URL("../..", import.meta.url).pathname);
// IMG_OUT renders the images elsewhere (e.g. to merge only the renders that
// are not replaced by AI imagery listed in src/data/generated-images.json).
const imgRoot = process.env.IMG_OUT ? path.resolve(process.env.IMG_OUT) : path.join(root, "public/images/products");
const modelRoot = path.join(root, "public/models");

async function worker(id) {
  const { browser, page, font } = await openStudio();
  try {
    while (jobs.length) {
      const { p, c, i } = jobs.shift();
      const dir = path.join(imgRoot, p.handle, c.slug);
      if (skipExisting && existsSync(path.join(dir, "still-life.webp"))) continue;
      mkdirSync(dir, { recursive: true });
      const t = Date.now();
      const shots = await page.evaluate((req) => window.BRAND_STUDIO.renderProduct(req), {
        spec: p.garment, colorway: c.colorway, font, width: W, height: H,
      });
      for (const [k, v] of Object.entries(shots)) {
        await sharp(dataUrlToBuffer(v)).webp({ quality: k === "detail" ? 76 : 84, effort: 5 }).toFile(path.join(dir, `${k}.webp`));
      }
      // 3D model + viewer textures
      const model = await page.evaluate((req) => window.BRAND_STUDIO.exportModel(req), { spec: p.garment, colorway: c.colorway, font });
      const texDir = path.join(modelRoot, p.handle, c.slug);
      mkdirSync(texDir, { recursive: true });
      for (const [k, v] of Object.entries(model.albedo)) {
        await sharp(dataUrlToBuffer(v)).resize({ width: 1024, height: 1024, fit: "inside" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(texDir, `${k}.jpg`));
      }
      if (i === 0) writeFileSync(path.join(modelRoot, `${p.handle}.glb`), Buffer.from(model.glb, "base64"));
      console.log(`[w${id}] ${p.handle} / ${c.slug} — ${((Date.now() - t) / 1000).toFixed(1)}s (${jobs.length} left)`);
    }
  } finally {
    await browser.close();
  }
}

mkdirSync(imgRoot, { recursive: true });
mkdirSync(modelRoot, { recursive: true });
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, (_, k) => worker(k + 1)));
console.log("All renders complete.");
