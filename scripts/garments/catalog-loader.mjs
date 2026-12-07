// Loads the TypeScript catalogue from Node via esbuild (no ts-node needed).
import { build } from "esbuild";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeFileSync, mkdtempSync } from "node:fs";
import os from "node:os";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function loadCatalog() {
  const res = await build({
    entryPoints: [path.join(root, "src/data/catalog.ts")],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
    alias: { "@": path.join(root, "src") },
    logLevel: "warning",
  });
  const dir = mkdtempSync(path.join(os.tmpdir(), "bagdatli-cat-"));
  const file = path.join(dir, "catalog.mjs");
  writeFileSync(file, res.outputFiles[0].text);
  const mod = await import(pathToFileURL(file).href);
  return mod.RAW_PRODUCTS;
}
