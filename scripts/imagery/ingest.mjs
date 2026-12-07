// Downloads a generated image URL and stores it as an optimised WebP.
// Usage: node scripts/imagery/ingest.mjs <url> <out.webp>
// Uses curl so the environment's HTTPS proxy settings are honoured.
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.resolve("package.json"));
const sharp = require("sharp");
const [url, out] = process.argv.slice(2);
if (!url || !out || !/^https:\/\/www\.figma\.com\//.test(url)) throw new Error("usage: ingest.mjs <https://www.figma.com/... url> <out.webp>");
const tmp = path.join(os.tmpdir(), `ingest-${process.pid}-${Date.now()}.png`);
execFileSync("curl", ["-sSfL", "--retry", "4", "--retry-delay", "2", "-o", tmp, url]);
const buf = readFileSync(tmp);
rmSync(tmp, { force: true });
mkdirSync(path.dirname(out), { recursive: true });
const img = sharp(buf);
const meta = await img.metadata();
await img.webp({ quality: 82 }).toFile(out);
// Register the file as AI-generated so the storefront labels it honestly.
const manifest = path.resolve("src/data/generated-images.json");
const list = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")) : [];
const pub = "/" + path.relative(path.resolve("public"), path.resolve(out)).split(path.sep).join("/");
if (!list.includes(pub)) {
  list.push(pub);
  list.sort();
  writeFileSync(manifest, JSON.stringify(list, null, 1) + "\n");
}
console.log(`saved ${out} ${meta.width}x${meta.height}`);
