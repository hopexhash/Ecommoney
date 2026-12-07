// Recolours the warm studio backdrop of packshot images to the site's light grey.
// The backdrop is found with a flood fill from the image border that stops at
// edges (garment outlines), so the garment's own colour is left untouched.
// Usage: node scripts/imagery/regrey.mjs <in> <out> [#EEEDEA]
import sharp from "sharp";

const [, , inPath, outPath, hex = "#EEEDEA"] = process.argv;
const target = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const img = sharp(inPath).removeAlpha();
const { data, info } = await img.clone().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const soft = (await img.clone().blur(1.2).raw().toBuffer());
const N = W * H;

// Backdrop reference: median of the border pixels.
const border = [];
for (let x = 0; x < W; x += 4) border.push(x, x + (H - 1) * W);
for (let y = 0; y < H; y += 4) border.push(y * W, y * W + W - 1);
const med = (c) => { const v = border.map((i) => data[i * 3 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
const bg = [med(0), med(1), med(2)];
const bgChroma = [bg[0] - bg[1], bg[1] - bg[2]];

const lum = (buf, i) => 0.299 * buf[i * 3] + 0.587 * buf[i * 3 + 1] + 0.114 * buf[i * 3 + 2];
const chromaOk = (i) => {
  const r = soft[i * 3], g = soft[i * 3 + 1], b = soft[i * 3 + 2];
  return Math.abs(r - g - bgChroma[0]) <= 7 && Math.abs(g - b - bgChroma[1]) <= 8;
};
// Max luminance change between neighbouring backdrop pixels. If the fill leaks
// into a light garment (almost the whole frame selected), retry more strictly.
let mask, tail;
for (const STEP of [1.6, 1.0, 0.6, 0.35]) {
mask = new Uint8Array(N);
const queue = new Int32Array(N);
let head = 0;
tail = 0;
const seed = (i) => { if (!mask[i] && chromaOk(i)) { mask[i] = 1; queue[tail++] = i; } };
for (let x = 0; x < W; x++) { seed(x); seed(x + (H - 1) * W); }
for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
while (head < tail) {
  const i = queue[head++];
  const x = i % W, y = (i / W) | 0, l = lum(soft, i);
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
    if (j < 0 || mask[j]) continue;
    if (Math.abs(lum(soft, j) - l) <= STEP && chromaOk(j)) { mask[j] = 1; queue[tail++] = j; }
  }
}
if (tail / N < 0.86) break;
}

// Feather the mask, then white-balance masked pixels from the backdrop to the target grey.
const gain = target.map((t, c) => t / bg[c]);
const feather = await sharp(Buffer.from(mask.map((m) => m * 255)), { raw: { width: W, height: H, channels: 1 } })
  .blur(1.5).raw().toBuffer();
const out = Buffer.alloc(N * 3);
for (let i = 0; i < N; i++) {
  const a = feather[i] / 255;
  for (let c = 0; c < 3; c++) {
    const v = data[i * 3 + c];
    out[i * 3 + c] = Math.max(0, Math.min(255, Math.round(v + (v * gain[c] - v) * a)));
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 82 }).toFile(outPath);
console.log(`${inPath}: backdrop rgb(${bg}) → ${hex}, ${(100 * tail / N).toFixed(1)}% recoloured`);
