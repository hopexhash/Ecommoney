// Brand icons from the BAGDATLI "B" monogram in ivory on espresso for favicon /
// app icons, and an Open Graph image with the wordmark lockup over the campaign
// hero. Run after scripts/brand/build-brand.mjs.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");

const MONOGRAM = "public/brand/bagdatli-monogram-mask.png";
const LOCKUP = "public/brand/bagdatli-lockup-mask.png";
const BROWN = "#302820";

/** Recolours the white-on-transparent logo mask. */
async function tint(input, [r, g, b]) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

const mark = await sharp(await tint(MONOGRAM, [0xf5, 0xf1, 0xe9])).resize({ width: 330, height: 330, fit: "inside" }).png().toBuffer();
const markMeta = await sharp(mark).metadata();
const icon = await sharp({ create: { width: 512, height: 512, channels: 4, background: BROWN } })
  .composite([{ input: mark, left: Math.round((512 - markMeta.width) / 2), top: Math.round((512 - markMeta.height) / 2) }])
  .png()
  .toBuffer();
writeFileSync("src/app/icon.png", icon);
writeFileSync("public/icon.png", icon);
await sharp(icon).resize(180, 180).png().toFile("src/app/apple-icon.png");
await sharp(icon).resize(180, 180).png().toFile("public/apple-icon.png");

// favicon.ico: 32px PNG in an ICO container (RGBA)
const p32 = await sharp(icon).resize(32, 32).ensureAlpha().png({ palette: false }).toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12); header.writeUInt32LE(p32.length, 14); header.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([header, p32]));

// Open Graph: hero crop + white lockup
const logoWhite = await sharp(LOCKUP).resize({ width: 520 }).png().toBuffer();
const lm = await sharp(logoWhite).metadata();
const bg = await sharp("public/images/campaign/hero-desktop.webp").resize(1200, 630, { fit: "cover", position: "centre" }).modulate({ brightness: 0.82 }).toBuffer();
await sharp(bg)
  .composite([{ input: logoWhite, left: 110, top: Math.round((630 - lm.height) / 2) }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile("public/images/campaign/og.jpg");
console.log("icons + og written");
