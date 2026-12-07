/**
 * A Surface is a set of aligned canvases that together describe one side of a
 * garment piece as PBR texture maps:
 *   albedo  – base colour (sRGB)
 *   height  – relief (grey, 128 = flat) → converted into a tangent-space normal map
 *   mr      – glTF metallic/roughness (G = roughness, B = metalness)
 *
 * Everything is drawn in millimetre coordinates of the piece, so the same
 * painter can produce a full-garment texture or a high-resolution crop for
 * close-up detail shots.
 */
import { fbm, hash2, hexToRgb, mix, noise1, noise2, type RGB } from "./noise";
import type { Colorway, FabricKind } from "./types";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class Surface {
  readonly albedo: HTMLCanvasElement;
  readonly height: HTMLCanvasElement;
  readonly mr: HTMLCanvasElement;
  readonly a: CanvasRenderingContext2D;
  readonly h: CanvasRenderingContext2D;
  readonly m: CanvasRenderingContext2D;
  readonly W: number;
  readonly H: number;

  constructor(
    /** Region of the piece covered by this surface, in mm. */
    readonly region: Rect,
    /** Pixels per millimetre. */
    readonly ppm: number,
  ) {
    this.W = Math.max(4, Math.round(region.w * ppm));
    this.H = Math.max(4, Math.round(region.h * ppm));
    const mk = () => {
      const c = document.createElement("canvas");
      c.width = this.W;
      c.height = this.H;
      return c;
    };
    this.albedo = mk();
    this.height = mk();
    this.mr = mk();
    this.a = this.albedo.getContext("2d", { willReadFrequently: true })!;
    this.h = this.height.getContext("2d", { willReadFrequently: true })!;
    this.m = this.mr.getContext("2d", { willReadFrequently: true })!;
    for (const ctx of [this.a, this.h, this.m]) this.resetTransform(ctx);
    this.m.fillStyle = "rgb(255,230,0)";
    this.m.fillRect(region.x, region.y, region.w, region.h);
  }

  resetTransform(ctx: CanvasRenderingContext2D) {
    const { ppm, region } = this;
    ctx.setTransform(ppm, 0, 0, ppm, -region.x * ppm, -region.y * ppm);
  }

  get all() {
    return [this.a, this.h, this.m];
  }

  /** Run a draw callback on each of the three layers with the same clip/path. */
  each(fn: (ctx: CanvasRenderingContext2D, layer: "a" | "h" | "m") => void) {
    fn(this.a, "a");
    fn(this.h, "h");
    fn(this.m, "m");
  }

  /** Fill the whole surface with a per-pixel woven / knitted fabric. */
  fillFabric(kind: FabricKind, cw: Colorway, opts: FabricOpts = {}) {
    paintFabric(this, kind, cw, opts, this.region);
  }

  /** Fill only a clipped area with a fabric (e.g. rib trims, contrast panels). */
  fillFabricInPath(path: Path2D, kind: FabricKind, cw: Colorway, opts: FabricOpts = {}) {
    // Paint into an offscreen surface covering only the path's bounds, then
    // composite through the path.
    const b = (path as Path2D & { __b?: Rect }).__b;
    const r0 = this.region;
    let region = r0;
    if (b) {
      const x0 = Math.max(r0.x, Math.floor((b.x - r0.x) * this.ppm) / this.ppm + r0.x);
      const y0 = Math.max(r0.y, Math.floor((b.y - r0.y) * this.ppm) / this.ppm + r0.y);
      const x1 = Math.min(r0.x + r0.w, b.x + b.w);
      const y1 = Math.min(r0.y + r0.h, b.y + b.h);
      if (x1 <= x0 || y1 <= y0) return;
      region = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    const tmp = new Surface(region, this.ppm);
    paintFabric(tmp, kind, cw, opts, region);
    const dx = Math.round((region.x - r0.x) * this.ppm);
    const dy = Math.round((region.y - r0.y) * this.ppm);
    const pairs: [CanvasRenderingContext2D, HTMLCanvasElement][] = [
      [this.a, tmp.albedo],
      [this.h, tmp.height],
      [this.m, tmp.mr],
    ];
    for (const [ctx, src] of pairs) {
      ctx.save();
      ctx.clip(path);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(src, dx, dy);
      ctx.restore();
    }
  }

  /** Convert the height layer into a tangent-space normal map canvas. */
  normalMap(strength = 2.2): HTMLCanvasElement {
    const { W, H } = this;
    const src = this.h.getImageData(0, 0, W, H).data;
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const octx = out.getContext("2d")!;
    const img = octx.createImageData(W, H);
    const d = img.data;
    const hAt = (x: number, y: number) => {
      x = x < 0 ? 0 : x >= W ? W - 1 : x;
      y = y < 0 ? 0 : y >= H ? H - 1 : y;
      return src[(y * W + x) * 4] / 255;
    };
    // strength is expressed per mm so maps are resolution independent
    const s = strength * this.ppm * 0.5;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx =
          hAt(x + 1, y - 1) + 2 * hAt(x + 1, y) + hAt(x + 1, y + 1) -
          (hAt(x - 1, y - 1) + 2 * hAt(x - 1, y) + hAt(x - 1, y + 1));
        const dy =
          hAt(x - 1, y + 1) + 2 * hAt(x, y + 1) + hAt(x + 1, y + 1) -
          (hAt(x - 1, y - 1) + 2 * hAt(x, y - 1) + hAt(x + 1, y - 1));
        let nx = -dx * s * 0.25;
        let ny = dy * s * 0.25; // +y in texture space is up (flipY)
        let nz = 1;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;
        const i = (y * W + x) * 4;
        d[i] = (nx * 0.5 + 0.5) * 255;
        d[i + 1] = (ny * 0.5 + 0.5) * 255;
        d[i + 2] = (nz * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    return out;
  }
}

export interface FabricOpts {
  /** Denim wash amount (0..1) – overrides colorway.wash. */
  wash?: number;
  /** Rib knit (vertical ribs) with given period in mm. */
  rib?: number;
  /** Rotate the fabric grain 90° (for cuffs/waistbands knitted sideways). */
  rotate?: boolean;
  /** Override base colour (e.g. contrast trims). */
  base?: string;
  /** Darken/lighten factor applied to the result (-1..1). */
  tone?: number;
  seed?: number;
}

/** Per-pixel fabric synthesis. Coordinates are evaluated in mm. */
function paintFabric(s: Surface, kind: FabricKind, cw: Colorway, o: FabricOpts, region: Rect) {
  const { W, H, ppm } = s;
  const A = s.a.createImageData(W, H);
  const Hh = s.h.createImageData(W, H);
  const M = s.m.createImageData(W, H);
  const a = A.data;
  const hd = Hh.data;
  const md = M.data;
  const base = hexToRgb(o.base ?? cw.base);
  const sec = hexToRgb(cw.secondary);
  const wash = o.wash ?? cw.wash ?? 0;
  const seed = o.seed ?? 7;
  const tone = o.tone ?? 0;

  // Pre-compute 1D yarn variation tables for speed (per 0.1mm across 4m)
  for (let py = 0; py < H; py++) {
    const yy = region.y + (py + 0.5) / ppm;
    for (let px = 0; px < W; px++) {
      const xx = region.x + (px + 0.5) / ppm;
      const x = o.rotate ? yy : xx;
      const y = o.rotate ? xx : yy;
      let c: RGB;
      let h = 0.5;
      let rough = 0.9;

      if (o.rib) {
        // Rib knit: strong vertical wales, small loops along the wale.
        const r = 0.5 + 0.5 * Math.sin((x / o.rib) * Math.PI * 2);
        const loop = 0.5 + 0.5 * Math.sin((y / 0.9) * Math.PI * 2 + Math.abs(((x / o.rib) % 1) - 0.5) * 6);
        const n = fbm(x * 0.05, y * 0.05, 2, seed);
        const v = 0.62 + r * 0.38 - (1 - loop) * 0.06 * r + (n - 0.5) * 0.06;
        c = mix(base, sec, 0.15 * (1 - r));
        c = [c[0] * v * 1.05, c[1] * v * 1.05, c[2] * v * 1.05];
        h = 0.35 + r * 0.5 + loop * 0.05;
        rough = 0.92;
      } else if (kind === "denim") {
        // 3/1 right-hand twill: diagonal ridges, warp (indigo) over weft (ecru).
        const tw = 0.5 + 0.5 * Math.sin(((x + y) / 0.85) * Math.PI * 2);
        // ring-spun slub: vertical streaks of varying warp yarn thickness
        const slub = noise1(x * 2.2, seed) * 0.6 + noise2(x * 2.2, y * 0.012, seed + 3) * 0.4;
        const weftSlub = noise2(x * 0.02, y * 3.1, seed + 9);
        const mottled = fbm(x * 0.012, y * 0.008, 3, seed + 11);
        const weftShow = 0.03 + wash * 0.24 + (1 - tw) * (0.07 + wash * 0.24) + (slub - 0.5) * (0.12 + wash * 0.3);
        const t = Math.max(0, Math.min(1, weftShow + (weftSlub - 0.5) * 0.025 + (mottled - 0.5) * (0.06 + wash * 0.25)));
        c = mix(base, sec, t);
        const v = 0.93 + tw * 0.1;
        c = [c[0] * v, c[1] * v, c[2] * v];
        h = 0.42 + tw * 0.28 + (slub - 0.5) * 0.15;
        rough = 0.88;
      } else if (kind === "fleece") {
        // Face of a cotton jersey/fleece: fine wales with subtle heather.
        const wale = 0.5 + 0.5 * Math.sin((x / 0.72) * Math.PI * 2);
        const course = 0.5 + 0.5 * Math.sin((y / 0.6) * Math.PI * 2 + wale * 1.2);
        const cell = hash2(Math.floor(x / 0.55), Math.floor(y / 0.9), seed);
        const heather = cell > 0.86 ? (cell - 0.86) * 4 : 0;
        const mott = fbm(x * 0.02, y * 0.02, 3, seed);
        c = mix(base, sec, Math.min(1, heather * 0.9 + (mott - 0.5) * 0.25 + 0.04));
        const v = 0.95 + wale * 0.05 + course * 0.03 + (mott - 0.5) * 0.06;
        c = [c[0] * v, c[1] * v, c[2] * v];
        h = 0.45 + wale * 0.12 + course * 0.08;
        rough = 0.95;
      } else if (kind === "knit") {
        // Fine-gauge textured knit: chevron (V) stitches in columns + subtle pattern bands.
        const col = x / 1.6;
        const fx = col - Math.floor(col);
        const chevron = y / 1.35 + Math.abs(fx - 0.5) * 1.1;
        const st = 0.5 + 0.5 * Math.cos(chevron * Math.PI * 2);
        const groove = Math.pow(Math.abs(fx - 0.5) * 2, 6);
        const band = 0.5 + 0.5 * Math.sin((y / 9) * Math.PI * 2); // tuck-stitch texture rows
        const mott = fbm(x * 0.03, y * 0.03, 2, seed);
        c = mix(base, sec, 0.18 * (1 - st) + groove * 0.35 + band * 0.06 + (mott - 0.5) * 0.12);
        const v = 0.9 + st * 0.12 - groove * 0.12;
        c = [c[0] * v, c[1] * v, c[2] * v];
        h = 0.3 + st * 0.45 - groove * 0.25 + band * 0.08;
        rough = 0.96;
      } else if (kind === "cotton") {
        // Plain-weave cotton: very fine cross-hatch, slubs, soft mottle.
        const wx = 0.5 + 0.5 * Math.sin((x / 0.42) * Math.PI * 2);
        const wy = 0.5 + 0.5 * Math.sin((y / 0.42) * Math.PI * 2);
        const slub = noise2(x * 0.9, y * 0.02, seed) * 0.6 + noise2(x * 0.02, y * 0.9, seed + 1) * 0.4;
        const mott = fbm(x * 0.015, y * 0.015, 3, seed);
        c = mix(base, sec, (slub - 0.5) * 0.35 + (mott - 0.5) * 0.3 + 0.1);
        const v = 0.96 + (wx * wy) * 0.05;
        c = [c[0] * v, c[1] * v, c[2] * v];
        h = 0.45 + wx * wy * 0.15 + (slub - 0.5) * 0.1;
        rough = 0.9;
      } else {
        // tricot: smooth, fine vertical lines, gentle lustre
        const line = 0.5 + 0.5 * Math.sin((x / 0.5) * Math.PI * 2);
        const mott = fbm(x * 0.02, y * 0.02, 3, seed);
        c = mix(base, sec, (mott - 0.5) * 0.25 + 0.05);
        const v = 0.97 + line * 0.03;
        c = [c[0] * v, c[1] * v, c[2] * v];
        h = 0.48 + line * 0.06;
        rough = 0.62;
      }

      if (tone) {
        const t = Math.abs(tone);
        c = tone > 0 ? mix(c, [255, 255, 255], t) : mix(c, [0, 0, 0], t);
      }
      const i = (py * W + px) * 4;
      a[i] = c[0];
      a[i + 1] = c[1];
      a[i + 2] = c[2];
      a[i + 3] = 255;
      const hv = h * 255;
      hd[i] = hd[i + 1] = hd[i + 2] = hv;
      hd[i + 3] = 255;
      md[i] = 255;
      md[i + 1] = rough * 255;
      md[i + 2] = 0;
      md[i + 3] = 255;
    }
  }
  s.a.putImageData(A, 0, 0);
  s.h.putImageData(Hh, 0, 0);
  s.m.putImageData(M, 0, 0);
}
