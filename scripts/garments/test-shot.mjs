// Quick single render for development: node scripts/garments/test-shot.mjs <handle> <colorIndex> <shot> [out]
import { writeFileSync } from "node:fs";
import { openStudio, dataUrlToBuffer } from "./studio-runner.mjs";
import { loadCatalog } from "./catalog-loader.mjs";

const [handle = "essential-straight-denim", ci = "0", shot = "front", out] = process.argv.slice(2);
const products = await loadCatalog();
const p = products.find((x) => x.handle === handle);
const color = p.colors[Number(ci)];
const { browser, page, font } = await openStudio();
const t = Date.now();
const url = await page.evaluate(
  (req) => (req.shot === "paint" ? window.BRAND_STUDIO.paintOnly(req) : window.BRAND_STUDIO.renderShot(req)),
  { spec: p.garment, colorway: color.colorway, shot, font, width: 800, height: 1000 },
).catch((e) => {
  console.error(e);
  return null;
});
const shotName = shot;
void shotName;
if (url) {
  const file = out ?? `/tmp/claude-0/s/965873721934/scratchpad/${handle}-${shot}.${shot === "paint" ? "jpg" : "png"}`;
  writeFileSync(file, dataUrlToBuffer(url));
  console.log("wrote", file, Date.now() - t, "ms");
}
await browser.close();
