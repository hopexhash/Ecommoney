// Builds the BAGDATLI brand assets.
//  - Monogram: traced from the supplied "B" mark (brand-source/bagdatli-monogram-original.png,
//    black on light grey) into a transparency mask plus coloured PNGs.
//  - Wordmark + lockup: "BAGDATLI" (and "A LEGACY OF ELEGANCE.") set in Bodoni Moda,
//    rendered once in a headless browser so the logo never depends on font loading.
// Outputs public/brand/*.png and src/components/brand/logo-meta.ts.
// Usage: node scripts/brand/build-brand.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");
const { chromium } = require("playwright");

mkdirSync("public/brand", { recursive: true });
const ESPRESSO = [0x30, 0x28, 0x20];

/** Turn a luminance mask buffer (255 = ink) into coloured RGBA PNGs. */
async function writeVariants(alpha, W, H, base) {
  const rgba = ([r, g, b]) => {
    const out = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = alpha[i];
    }
    return sharp(out, { raw: { width: W, height: H, channels: 4 } });
  };
  await rgba([255, 255, 255]).png({ compressionLevel: 9 }).toFile(`public/brand/${base}-mask.png`);
  await rgba(ESPRESSO).png({ compressionLevel: 9 }).toFile(`public/brand/${base}-dark.png`);
  await rgba([255, 255, 255]).png({ compressionLevel: 9 }).toFile(`public/brand/${base}-light.png`);
}

/** Bounding box of pixels where test(value) is true in a 1-channel buffer. */
function bbox(buf, W, H, test) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (test(buf[y * W + x])) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}

// ── Monogram ──────────────────────────────────────────────────────────────
{
  const src = "brand-source/bagdatli-monogram-original.png";
  const { data, info } = await sharp(src).greyscale().raw().toBuffer({ resolveWithObject: true });
  // The mark sits on a light square between black bars: find the light square
  // along the centre column, then the dark ink inside it.
  const cx = info.width >> 1;
  let top = 0, bottom = info.height - 1;
  while (top < info.height && data[top * info.width + cx] < 200) top++;
  while (bottom > 0 && data[bottom * info.width + cx] < 200) bottom--;
  const square = { left: 0, top: top + 4, width: info.width, height: bottom - top - 8 };
  const sq = await sharp(src).extract(square).greyscale().raw().toBuffer({ resolveWithObject: true });
  const b = bbox(sq.data, sq.info.width, sq.info.height, (v) => v < 128);
  const pad = 6;
  const crop = { left: b.x0 - pad, top: square.top + b.y0 - pad, width: b.x1 - b.x0 + 1 + pad * 2, height: b.y1 - b.y0 + 1 + pad * 2 };
  const SCALE = 2;
  const W = crop.width * SCALE, H = crop.height * SCALE;
  const lum = await sharp(src).extract(crop).greyscale().resize(W, H, { kernel: "lanczos3" }).raw().toBuffer();
  // Background ≈ 243, ink ≈ 0 → alpha with a levels curve that keeps edges soft.
  const alpha = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) alpha[i] = Math.max(0, Math.min(255, Math.round(((235 - lum[i]) / 215) * 255)));
  await writeVariants(alpha, W, H, "bagdatli-monogram");
  globalThis.MONO = { W, H };
}

// ── Wordmark and lockup ───────────────────────────────────────────────────
const font = readFileSync("src/fonts/bodoni-moda-latin-wght-normal.woff2").toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><head><style>
  @font-face { font-family: Bodoni; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 400 900; }
  html, body { margin: 0; background: transparent; }
  .wm { display: inline-block; padding: 40px 60px; font-family: Bodoni; color: #000; text-align: center; }
  .name { font-size: 220px; font-weight: 500; letter-spacing: 0.2em; margin-right: -0.2em; line-height: 1; }
  .motto { margin-top: 70px; font-size: 50px; font-weight: 500; letter-spacing: 0.42em; margin-right: -0.42em; line-height: 1; }
</style></head><body>
  <div id="wordmark" class="wm"><div class="name">BAGDATLI</div></div><br>
  <div id="lockup" class="wm"><div class="name">BAGDATLI</div><div class="motto">A LEGACY OF ELEGANCE.</div></div>
</body></html>`);
await page.evaluate(() => document.fonts.ready);

const meta = {};
for (const id of ["wordmark", "lockup"]) {
  const png = await page.locator(`#${id}`).screenshot({ omitBackground: true });
  // Black text on transparency → alpha channel is the mask; trim to the ink.
  const trimmed = await sharp(png).trim({ threshold: 1 }).toBuffer();
  const { data, info } = await sharp(trimmed).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  await writeVariants(data, info.width, info.height, `bagdatli-${id}`);
  meta[id] = { W: info.width, H: info.height };
}
await browser.close();

writeFileSync(
  "src/components/brand/logo-meta.ts",
  `// Generated by scripts/brand/build-brand.mjs.
export const WORDMARK_SRC = "/brand/bagdatli-wordmark-mask.png";
export const WORDMARK_RATIO = ${(meta.wordmark.W / meta.wordmark.H).toFixed(4)};
export const LOCKUP_SRC = "/brand/bagdatli-lockup-mask.png";
export const LOCKUP_RATIO = ${(meta.lockup.W / meta.lockup.H).toFixed(4)};
export const MONOGRAM_SRC = "/brand/bagdatli-monogram-mask.png";
export const MONOGRAM_RATIO = ${(globalThis.MONO.W / globalThis.MONO.H).toFixed(4)};
`,
);
console.log("brand assets built", meta, globalThis.MONO);
