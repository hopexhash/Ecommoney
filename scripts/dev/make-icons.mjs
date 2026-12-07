// Renders brand icons (favicon, app icon, apple touch icon) from the brand serif.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const font = readFileSync("src/fonts/cormorant-garamond-latin-500-normal.woff2").toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
await page.setContent(`<style>@font-face{font-family:M;src:url(data:font/woff2;base64,${font})}html,body{margin:0}
div{width:512px;height:512px;background:#29231F;color:#F5F2EB;display:flex;align-items:center;justify-content:center;font:500 360px/1 M;padding-bottom:28px;box-sizing:border-box}</style><div>M</div>`);
await page.evaluate(() => document.fonts.ready);
const png = await page.screenshot({ type: "png" });
await browser.close();
writeFileSync("src/app/icon.png", png);
await sharp(png).resize(180, 180).png().toFile("src/app/apple-icon.png");
await sharp(png).resize(180, 180).png().toFile("public/apple-icon.png");
await sharp(png).resize(512, 512).png().toFile("public/icon.png");
// favicon.ico: a 32px PNG wrapped in an ICO container
const p32 = await sharp(png).resize(32, 32).ensureAlpha().png({ palette: false }).toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6); header.writeUInt8(32, 7); header.writeUInt8(0, 8); header.writeUInt8(0, 9);
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12); header.writeUInt32LE(p32.length, 14); header.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([header, p32]));
console.log("icons written");
