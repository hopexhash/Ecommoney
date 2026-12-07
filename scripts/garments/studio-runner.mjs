// Shared helper: bundles the studio and opens it in headless Chromium.
import { build } from "esbuild";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function openStudio({ width = 1600, height = 2000 } = {}) {
  const res = await build({
    entryPoints: [path.join(root, "src/lib/garments/studio.ts")],
    bundle: true,
    format: "iife",
    write: false,
    target: "es2022",
    minify: false,
    logLevel: "warning",
  });
  const code = res.outputFiles[0].text;
  const browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") console.log("[page]", m.type(), m.text());
  });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  await page.setContent("<!doctype html><html><body style='margin:0'></body></html>");
  await page.addScriptTag({ content: code });
  const font =
    "data:font/woff2;base64," +
    readFileSync(path.join(root, "node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2")).toString("base64");
  void width;
  void height;
  return { browser, page, font, root };
}

export function dataUrlToBuffer(url) {
  return Buffer.from(url.split(",")[1], "base64");
}
