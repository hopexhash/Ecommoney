// Brand icons from the MASAL signature logo: the signature's "M" in ivory on
// dark brown for favicon / app icons (the full signature is unreadable at
// 16–32px), and an Open Graph image with the full logo over the campaign hero.
// Run after scripts/brand/trace-logo.mjs.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");

const MASK = "public/brand/masal-logo-mask.png";
const { width: vw, height: vh } = await sharp(MASK).metadata();
const BROWN = "#302820";

/** Recolours the white-on-transparent logo mask. */
async function tint(input, [r, g, b]) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

// The "M" occupies roughly the first 45% of the signature's width.
const mLeft = await sharp(MASK).extract({ left: 0, top: 0, width: Math.round(vw * 0.45), height: vh }).png().toBuffer();
const mCrop = await sharp(mLeft).trim().png().toBuffer();
const mark = await sharp(await tint(mCrop, [0xf5, 0xf1, 0xe9])).resize({ width: 380, height: 380, fit: "inside" }).png().toBuffer();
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

// Open Graph: hero crop + white logo
const logoWhite = await sharp(MASK).resize({ width: 440 }).png().toBuffer();
const lm = await sharp(logoWhite).metadata();
const bg = await sharp("public/images/campaign/hero-desktop.webp").resize(1200, 630, { fit: "cover", position: "centre" }).modulate({ brightness: 0.82 }).toBuffer();
await sharp(bg)
  .composite([{ input: logoWhite, left: 110, top: Math.round((630 - lm.height) / 2) }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile("public/images/campaign/og.jpg");
console.log("icons + og written");
