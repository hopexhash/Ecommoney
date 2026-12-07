// Renders campaign / editorial imagery (3D still lifes) for the storefront.
// Usage: node scripts/garments/render-campaign.mjs [name ...]   (PREVIEW=1 for 1/3 size)
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { openStudio, dataUrlToBuffer } from "./studio-runner.mjs";
import { loadCatalog } from "./catalog-loader.mjs";

const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");
const OUT = path.resolve("public/images/campaign");
mkdirSync(OUT, { recursive: true });
const preview = process.env.PREVIEW === "1";

const products = await loadCatalog();
const fs = (handle, ci = 0) => {
  const p = products.find((x) => x.handle === handle);
  return { spec: p.garment, colorway: p.colors[ci].colorway };
};

// Scene compositions. Camera units are millimetres; niche is at x=-620, plinth at x=560.
const wide = { x: 120, y: 1250, z: 3300, tx: 40, ty: 1080, tz: -500, fov: 32 };
const SHOTS = [
  { name: "hero-desktop", w: 2400, h: 1350, variant: "hero", hanging: fs("signature-essential-set", 0), stack: [fs("essential-straight-denim", 0), fs("classic-slim-denim", 0), fs("premium-wide-leg-denim", 0)], extra: fs("heritage-knit-set", 0), camera: { x: -1500, y: 1150, z: 3900, tx: -1450, ty: 1050, tz: -500, fov: 30 } },
  { name: "hero-mobile", w: 1080, h: 1500, variant: "hero", hanging: fs("signature-essential-set", 0), stack: [fs("essential-straight-denim", 0), fs("classic-slim-denim", 0), fs("premium-wide-leg-denim", 0)], extra: fs("heritage-knit-set", 0), camera: { x: -560, y: 1700, z: 3600, tx: -520, ty: 1500, tz: -600, fov: 36 } },
  { name: "collection-all", w: 2400, h: 1100, variant: "hero", hanging: fs("relaxed-luxury-set", 0), stack: [fs("signature-relaxed-denim", 0), fs("tailored-denim", 0), fs("vintage-wash-denim", 0)], extra: fs("minimalist-cotton-set", 0), camera: { x: 0, y: 1200, z: 3700, tx: -20, ty: 1050, tz: -500, fov: 27 } },
  { name: "collection-denim", w: 2400, h: 1100, variant: "denim", hanging: fs("signature-track-set", 1), stack: [fs("essential-straight-denim", 0), fs("vintage-wash-denim", 0), fs("classic-slim-denim", 1), fs("premium-wide-leg-denim", 1)], camera: { x: 900, y: 1300, z: 2500, tx: 480, ty: 860, tz: -380, fov: 30 } },
  { name: "collection-sets", w: 2400, h: 1100, variant: "sets", hanging: fs("heritage-knit-set", 0), stack: [fs("tailored-denim", 0)], extra: fs("everyday-premium-set", 0), camera: { x: -500, y: 1500, z: 2700, tx: -350, ty: 1250, tz: -600, fov: 30 } },
  { name: "collection-new", w: 2400, h: 1100, variant: "hero", hanging: fs("signature-track-set", 0), stack: [fs("premium-wide-leg-denim", 0), fs("tailored-denim", 1)], extra: fs("signature-essential-set", 1), camera: { x: 200, y: 1250, z: 3500, tx: 60, ty: 1050, tz: -500, fov: 27 } },
  { name: "tile-denim", w: 1200, h: 1500, variant: "denim", hanging: fs("signature-track-set", 1), stack: [fs("essential-straight-denim", 0), fs("classic-slim-denim", 0), fs("vintage-wash-denim", 0), fs("premium-wide-leg-denim", 0)], camera: { x: 700, y: 1250, z: 1900, tx: 520, ty: 900, tz: -360, fov: 32 } },
  { name: "tile-sets", w: 1200, h: 1500, variant: "sets", hanging: fs("signature-essential-set", 1), stack: [fs("tailored-denim", 0)], extra: fs("heritage-knit-set", 1), camera: { x: -560, y: 1450, z: 2300, tx: -560, ty: 1180, tz: -700, fov: 34 } },
  { name: "editorial-denim", w: 1600, h: 2000, variant: "denim", hanging: fs("relaxed-luxury-set", 1), stack: [fs("signature-relaxed-denim", 0), fs("essential-straight-denim", 1), fs("tailored-denim", 0)], camera: { x: 820, y: 1150, z: 1700, tx: 470, ty: 880, tz: -360, fov: 30 } },
  { name: "story-niche", w: 1600, h: 2000, variant: "story", hanging: fs("minimalist-cotton-set", 0), stack: [fs("classic-slim-denim", 0)], extra: fs("signature-essential-set", 0), camera: { x: -420, y: 1500, z: 2600, tx: -500, ty: 1200, tz: -700, fov: 36 } },
  { name: "about-hero", w: 2400, h: 1350, variant: "story", hanging: fs("heritage-knit-set", 1), stack: [fs("vintage-wash-denim", 1), fs("essential-straight-denim", 0)], extra: fs("relaxed-luxury-set", 0), camera: { x: 100, y: 1300, z: 3600, tx: 0, ty: 1080, tz: -500, fov: 30 } },
  { name: "about-detail", w: 1600, h: 2000, variant: "denim", hanging: fs("everyday-premium-set", 0), stack: [fs("premium-wide-leg-denim", 0), fs("signature-relaxed-denim", 1), fs("classic-slim-denim", 0)], extra: fs("minimalist-cotton-set", 1), camera: { x: 760, y: 1250, z: 1500, tx: 620, ty: 860, tz: -360, fov: 30 } },
  { name: "journal-fit", w: 1600, h: 1100, variant: "denim", hanging: fs("signature-track-set", 0), stack: [fs("essential-straight-denim", 0), fs("signature-relaxed-denim", 0), fs("classic-slim-denim", 0), fs("premium-wide-leg-denim", 0)], camera: { x: 760, y: 1200, z: 2100, tx: 520, ty: 880, tz: -380, fov: 30 } },
  { name: "journal-care", w: 1600, h: 1100, variant: "denim", hanging: fs("heritage-knit-set", 0), stack: [fs("vintage-wash-denim", 0), fs("tailored-denim", 0)], camera: { x: 560, y: 1050, z: 1500, tx: 460, ty: 840, tz: -360, fov: 30 } },
  { name: "journal-wardrobe", w: 1600, h: 1100, variant: "hero", ...{ hanging: fs("relaxed-luxury-set", 0), stack: [fs("tailored-denim", 1), fs("essential-straight-denim", 2)], extra: fs("signature-essential-set", 2) }, camera: wide },
  { name: "journal-sets", w: 1600, h: 1100, variant: "sets", hanging: fs("everyday-premium-set", 1), stack: [fs("classic-slim-denim", 0)], extra: fs("relaxed-luxury-set", 1), camera: { x: -380, y: 1450, z: 2500, tx: -420, ty: 1200, tz: -650, fov: 32 } },
  { name: "og", w: 1200, h: 630, variant: "hero", hanging: fs("signature-essential-set", 0), stack: [fs("essential-straight-denim", 0), fs("classic-slim-denim", 0), fs("premium-wide-leg-denim", 0)], extra: fs("heritage-knit-set", 0), camera: { x: -1300, y: 1150, z: 3900, tx: -1250, ty: 1050, tz: -500, fov: 28 }, jpeg: true },
];

const only = process.argv.slice(2);
const list = only.length ? SHOTS.filter((s) => only.includes(s.name)) : SHOTS;
const { browser, page, font } = await openStudio();
for (const s of list) {
  const t = Date.now();
  const k = preview ? 3 : 1;
  const w = Math.round(s.w / k), h = Math.round(s.h / k);
  const url = await page.evaluate((req) => window.MASAL_STUDIO.renderHero(req), { width: w, height: h, font, hanging: s.hanging, stack: s.stack, extra: s.extra, variant: s.variant, camera: s.camera });
  const buf = dataUrlToBuffer(url);
  const img = sharp(buf);
  if (s.jpeg) await img.jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, `${s.name}.jpg`));
  else await img.webp({ quality: 80 }).toFile(path.join(OUT, `${s.name}.webp`));
  console.log(`${s.name} ${w}×${h} — ${((Date.now() - t) / 1000).toFixed(1)}s`);
}
await browser.close();
