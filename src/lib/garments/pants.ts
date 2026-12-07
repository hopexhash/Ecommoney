/**
 * Trousers: five-pocket jeans and set bottoms (joggers, sweatpants, knit and
 * cotton trousers, track pants). One pattern system, many constructions.
 */
import {
  bartack, button, doubleStitch, drawcord, embossText, eyelet, panel, relief, rivet, seam, sewButton, stitch, tone,
} from "./draw";
import { curve, interp, line, offsetPolyline, polygon, quadPts, rectPath, type P } from "./geom";
import { fbm, isLight, rgba, shade } from "./noise";
import type { Piece } from "./piece";
import type { Surface } from "./surface";
import type { BottomKind, Colorway, FabricKind, JeansSpec, LegShape } from "./types";

interface PantFit {
  W: number; // waist half width
  wb: number; // waistband height
  Hh: number; // hip half width
  yh: number; // hip line
  yc: number; // crotch depth
  L: number; // total length
  thigh: number; // per-leg half width 150mm below crotch
  knee: number;
  hem: number;
  xcHem: number; // leg centre at hem
  cuff?: number; // rib cuff height (joggers)
}

const JEANS_FITS: Record<LegShape, PantFit> = {
  straight: { W: 200, wb: 40, Hh: 246, yh: 200, yc: 290, L: 1065, thigh: 119, knee: 106, hem: 100, xcHem: 121 },
  relaxed: { W: 205, wb: 40, Hh: 260, yh: 205, yc: 300, L: 1055, thigh: 129, knee: 109, hem: 93, xcHem: 117 },
  slim: { W: 196, wb: 38, Hh: 238, yh: 195, yc: 285, L: 1065, thigh: 112, knee: 90, hem: 82, xcHem: 108 },
  wide: { W: 210, wb: 42, Hh: 272, yh: 205, yc: 310, L: 1085, thigh: 137, knee: 139, hem: 145, xcHem: 153 },
  tailored: { W: 200, wb: 42, Hh: 246, yh: 200, yc: 292, L: 1065, thigh: 118, knee: 103, hem: 98, xcHem: 120 },
};

const SET_FITS: Record<BottomKind, PantFit> = {
  jogger: { W: 200, wb: 50, Hh: 262, yh: 205, yc: 300, L: 1010, thigh: 129, knee: 104, hem: 54, xcHem: 117, cuff: 75 },
  "sweatpant-wide": { W: 205, wb: 50, Hh: 272, yh: 210, yc: 312, L: 1040, thigh: 136, knee: 136, hem: 142, xcHem: 150 },
  "knit-trouser": { W: 200, wb: 40, Hh: 258, yh: 205, yc: 300, L: 1040, thigh: 128, knee: 112, hem: 108, xcHem: 128 },
  "drawstring-trouser": { W: 205, wb: 45, Hh: 266, yh: 205, yc: 306, L: 1030, thigh: 132, knee: 122, hem: 118, xcHem: 135 },
  "track-pant": { W: 200, wb: 45, Hh: 258, yh: 205, yc: 300, L: 1030, thigh: 128, knee: 110, hem: 104, xcHem: 126 },
};

class PantGeom {
  K: number;
  xcCtrl: [number, number][];
  hwCtrl: [number, number][];
  constructor(public f: PantFit) {
    const { yc, L, Hh, thigh, knee, hem, xcHem, cuff } = f;
    this.K = yc + (L - yc) * 0.5;
    const xc0 = Hh / 2;
    this.xcCtrl = [
      [yc, xc0],
      [yc + 150, xc0 - 2],
      [this.K, (xc0 - 2 + xcHem) / 2],
      [L, xcHem],
    ];
    const hw: [number, number][] = [
      [yc, Hh / 2 - 2],
      [yc + 150, thigh],
      [this.K, knee],
    ];
    if (cuff) {
      hw.push([L - cuff - 10, Math.max(hem + 16, knee * 0.68)]);
      hw.push([L - cuff + 8, hem + 2]);
      hw.push([L, hem]);
    } else hw.push([L, hem]);
    this.hwCtrl = hw;
  }
  xc(y: number) {
    return interp(this.xcCtrl, y);
  }
  hw(y: number) {
    return interp(this.hwCtrl, y);
  }
  outer(y: number) {
    const { W, Hh, yh, yc } = this.f;
    if (y <= yh) return W + (Hh - W) * Math.sin(((y / yh) * Math.PI) / 2);
    if (y <= yc) return Hh;
    return this.xc(y) + this.hw(y);
  }
  inner(y: number) {
    return Math.max(2, this.xc(y) - this.hw(y));
  }
  /** Right-half outline from waist to crotch (clockwise), mirrored for full outline. */
  outlinePts(): P[] {
    const { L, yc } = this.f;
    const right: P[] = [];
    for (let y = 0; y <= L; y += 6) right.push([this.outer(y), y]);
    right.push([this.outer(L), L]);
    const inner: P[] = [];
    for (let y = L; y >= yc + 4; y -= 6) inner.push([this.inner(y), y]);
    inner.push([3, yc - 4]);
    inner.push([0, yc - 6]);
    return [...right, ...inner];
  }
  outline(): Path2D {
    const r = this.outlinePts();
    const l = [...r].reverse().map(([x, y]) => [-x, y] as P);
    return polygon([...r, ...l.slice(1)]);
  }
  legPath(side: 1 | -1, y0 = this.f.yc + 2): Path2D {
    const pts: P[] = [];
    for (let y = y0; y <= this.f.L; y += 8) pts.push([side * this.outer(y), y]);
    for (let y = this.f.L; y >= y0; y -= 8) pts.push([side * this.inner(y), y]);
    return polygon(pts);
  }
  /** Outline path offset inward by d along the outseam (right side x>0). */
  outseam(side: 1 | -1, d: number, y0: number, y1: number) {
    const pts: P[] = [];
    for (let y = y0; y <= y1; y += 8) pts.push([side * (this.outer(y) - d), y]);
    return pts;
  }
  inseam(side: 1 | -1, d: number, y0: number, y1: number) {
    const pts: P[] = [];
    for (let y = y0; y <= y1; y += 8) pts.push([side * (this.inner(y) + d), y]);
    return pts;
  }
  bounds(margin = 12) {
    let maxX = 0;
    for (let y = 0; y <= this.f.L; y += 5) maxX = Math.max(maxX, this.outer(y));
    return { x: -maxX - margin, y: -margin - 4, w: (maxX + margin) * 2, h: this.f.L + margin * 2 + 4 };
  }
}

// ─────────────────────────── shared painters ───────────────────────────

function edgeShade(s: Surface, g: PantGeom, base: string, amount: number) {
  const out = g.outline();
  // darker toward silhouette edges (fabric turns away) — painted inside via clip
  s.a.save();
  s.a.clip(out);
  tone(s, (c) => {
    c.lineWidth = 46;
    c.stroke(out);
  }, shade(base, -0.55), amount, 22, "multiply");
  // inner leg gap shadow
  tone(s, (c) => {
    c.lineWidth = 28;
    for (const side of [1, -1] as const) c.stroke(line(g.inseam(side, 0, g.f.yc, g.f.L)));
  }, shade(base, -0.6), amount * 0.8, 14, "multiply");
  s.a.restore();
}

function hemFinish(s: Surface, g: PantGeom, thread: string, depth = 18) {
  const { L } = g.f;
  for (const side of [1, -1] as const) {
    const y = L - depth;
    const xo = g.outer(y) - 3;
    const xi = g.inner(y) + 3;
    seam(s, line([[side * xi, y - 6], [side * xo, y - 6]]), { depth: 0.6 });
    stitch(s, line([[side * xi, y + 2], [side * xo, y + 2]]), thread);
    // hem roll: slight lift and darker edge
    tone(s, (c) => {
      c.fillRect(side > 0 ? xi : -xo, L - 6, xo - xi, 8);
    }, "#000", 0.12, 2.5);
    relief(s, (c) => c.fillRect(side > 0 ? xi : -xo, y - 4, xo - xi, depth), true, 0.12, 2);
  }
}

function legFolds(s: Surface, g: PantGeom, intensity: number, seed: number, stack = true) {
  const { yc, L } = g.f;
  // crotch radial folds
  for (const side of [1, -1] as const) {
    for (let i = 0; i < 3; i++) {
      const y0 = yc - 30 + i * 8;
      const pts: P[] = [
        [side * (8 + i * 6), y0],
        [side * (40 + i * 20), y0 + 50 + i * 20],
        [side * (70 + i * 26), y0 + 110 + i * 25],
      ];
      relief(s, (c) => { c.lineWidth = 7; c.stroke(curve(pts)); }, false, 0.2 * intensity, 5);
      relief(s, (c) => { c.lineWidth = 5; c.translate(side * 5, -4); c.stroke(curve(pts)); }, true, 0.14 * intensity, 4);
    }
    // stacking near the hem
    if (stack) {
      for (let i = 0; i < 4; i++) {
        const y = L - 70 - i * 46 - fbm(i, seed, 1, seed) * 20;
        const xi = g.inner(y);
        const xo = g.outer(y);
        const sag = 10 + i * 3;
        const pts: P[] = [
          [side * (xi + 8), y - (i % 2 ? sag : 0)],
          [side * ((xi + xo) / 2), y + sag * 0.6],
          [side * (xo - 8), y - (i % 2 ? 0 : sag)],
        ];
        relief(s, (c) => { c.lineWidth = 9; c.stroke(curve(pts)); }, false, 0.18 * intensity, 6);
        relief(s, (c) => { c.lineWidth = 6; c.translate(0, -7); c.stroke(curve(pts)); }, true, 0.12 * intensity, 5);
        tone(s, (c) => { c.lineWidth = 8; c.stroke(curve(pts)); }, "#000", 0.06 * intensity, 6);
      }
    }
    // knee softness
    const K = g.K;
    for (let i = 0; i < 2; i++) {
      const y = K - 30 + i * 50;
      const pts: P[] = [
        [side * (g.inner(y) + 15), y],
        [side * g.xc(y), y + 12],
        [side * (g.outer(y) - 15), y - 6],
      ];
      relief(s, (c) => { c.lineWidth = 12; c.stroke(curve(pts)); }, false, 0.1 * intensity, 9);
    }
  }
}

function crease(s: Surface, g: PantGeom, base: string) {
  for (const side of [1, -1] as const) {
    const pts: P[] = [];
    for (let y = g.f.yc - 40; y <= g.f.L - 22; y += 10) pts.push([side * g.xc(y), y]);
    relief(s, (c) => { c.lineWidth = 1.6; c.stroke(curve(pts)); }, true, 0.75, 0.7);
    relief(s, (c) => { c.lineWidth = 14; c.translate(side * 6, 0); c.stroke(curve(pts)); }, false, 0.12, 8);
    tone(s, (c) => { c.lineWidth = 2; c.stroke(curve(pts)); }, shade(base, 0.35), 0.35, 0.8);
    tone(s, (c) => { c.lineWidth = 10; c.translate(side * 7, 0); c.stroke(curve(pts)); }, "#000", 0.08, 6);
  }
}

function beltLoop(s: Surface, x: number, wb: number, cw: Colorway) {
  const p = rectPath(x - 6, -3, 12, wb + 13, 1.5);
  panel(s, p, { lift: 0.32, shadow: 0.38, dx: 0.8, dy: 1.5 });
  s.fillFabricInPath(p, "denim", cw, { seed: 31 });
  // re-apply edge shading on the loop
  tone(s, (c) => { c.lineWidth = 2.2; c.stroke(p); }, "#000", 0.25, 0.8);
  stitch(s, line([[x - 3.6, 2], [x - 3.6, wb + 6]]), cw.thread, { len: 2.4 });
  stitch(s, line([[x + 3.6, 2], [x + 3.6, wb + 6]]), cw.thread, { len: 2.4 });
  bartack(s, x, 1.5, 9, 0, cw.thread);
  bartack(s, x, wb + 6.5, 9, 0, cw.thread);
}

function waistband(s: Surface, g: PantGeom, cw: Colorway, rows: number[]) {
  const { wb } = g.f;
  const band = polygon([
    [-g.outer(0), 0], [g.outer(0), 0], [g.outer(wb), wb], [-g.outer(wb), wb],
  ]);
  panel(s, band, { lift: 0.14, shadow: 0.3 });
  for (const y of rows) stitch(s, line([[-g.outer(y) + 3, y], [g.outer(y) - 3, y]]), cw.thread);
  seam(s, line([[-g.outer(wb), wb], [g.outer(wb), wb]]), { depth: 0.9 });
}

/**
 * Ghost-mannequin waist opening: the inside of the back waistband shows above
 * the front band (the back rises higher than the front).
 */
function waistOpening(s: Surface, g: PantGeom, cw: Colorway, insideTone: string, depth = 10) {
  const W0 = g.outer(0);
  const lower: P[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = W0 - 5 - ((W0 - 5) * 2 * i) / 24;
    lower.push([x, 1.5 + depth * (1 - Math.pow(x / W0, 2))]);
  }
  const open = polygon([[-W0, -6], [W0, -6], ...lower]);
  s.a.save();
  s.a.clip(open);
  s.a.fillStyle = insideTone;
  s.a.fillRect(-W0, -8, W0 * 2, depth + 12);
  const gr = s.a.createLinearGradient(0, -2, 0, depth + 2);
  gr.addColorStop(0, "rgba(0,0,0,0.05)");
  gr.addColorStop(1, "rgba(0,0,0,0.55)");
  s.a.fillStyle = gr;
  s.a.fillRect(-W0, -8, W0 * 2, depth + 12);
  s.a.restore();
  s.h.save();
  s.h.clip(open);
  s.h.fillStyle = "#3a3a3a";
  s.h.fillRect(-W0, -8, W0 * 2, depth + 12);
  s.h.restore();
  // front band top edge: crisp lip with a highlight
  const lip = line(lower);
  s.a.save();
  s.a.strokeStyle = "rgba(255,255,255,0.16)";
  s.a.lineWidth = 1.2;
  s.a.translate(0, 0.9);
  s.a.stroke(lip);
  s.a.restore();
  // tiny care label stitched inside the back band
  const lab = rectPath(-8, -1, 16, depth * 0.55 + 2);
  s.a.fillStyle = "#E9E3D6";
  s.a.fill(lab);
  void cw;
}

// ─────────────────────────── jeans ───────────────────────────

function paintJeansFront(s: Surface, g: PantGeom, spec: JeansSpec, cw: Colorway) {
  const { W, wb, yc, L } = g.f;
  const wash = cw.wash ?? 0;
  const light = cw.secondary;
  s.fillFabric("denim", cw);
  edgeShade(s, g, cw.base, 0.42);

  // wash & fades (always a hint; stronger for washed denim)
  const wa = 0.035 + wash * 0.6;
  for (const side of [1, -1] as const) {
    tone(s, (c) => {
      c.beginPath();
      c.ellipse(side * (g.xc(yc + 140) + 6), yc + 150, 62, 175, 0, 0, Math.PI * 2);
      c.fill();
    }, light, wa * 0.55, 34, "screen");
    tone(s, (c) => {
      c.beginPath();
      c.ellipse(side * g.xc(g.K), g.K + 10, 52, 80, 0, 0, Math.PI * 2);
      c.fill();
    }, light, wa * 0.32, 26, "screen");
    // whiskers fanning from the fly toward the hip
    for (let i = 0; i < 5; i++) {
      const y0 = yc - 20 + i * 14;
      const pts: P[] = [
        [side * (26 + i * 4), y0],
        [side * (90 + i * 10), y0 - 25 - i * 2],
        [side * (150 + i * 12), y0 - 40 - i * 6],
      ];
      tone(s, (c) => { c.lineWidth = 7 - i * 0.6; c.lineCap = "round"; c.stroke(curve(pts)); }, light, wa * (0.5 - i * 0.07), 4.5, "screen");
      relief(s, (c) => { c.lineWidth = 5; c.stroke(curve(pts)); }, false, 0.12, 3);
    }
  }
  // dark hem and seat shadow
  tone(s, (c) => c.fillRect(-W * 2, L - 40, W * 4, 40), shade(cw.base, -0.5), 0.18, 16, "multiply");

  legFolds(s, g, 1, 5);
  if (spec.crease) crease(s, g, cw.base);

  // outseam & inseam
  for (const side of [1, -1] as const) {
    const os = g.outseam(side, 4, wb + 6, L - 8);
    seam(s, line(os), { depth: 0.7 });
    stitch(s, line(offsetPolyline(os, side * 3)), cw.thread, { len: 2.8 });
    const is = g.inseam(side, 4, yc + 14, L - 8);
    seam(s, line(is), { depth: 0.5 });
  }

  // front pockets (scoop)
  for (const side of [1, -1] as const) {
    const top: P = [side * (W - 78), wb];
    const yEnd = wb + 108;
    const bot: P = [side * (g.outer(yEnd) - 2), yEnd];
    const ctrl: P = [side * (W - 70), wb + 92];
    const scoop = quadPts(top, ctrl, bot, 24);
    // pocket opening shadow (depth)
    tone(s, (c) => { c.lineWidth = 6; c.translate(side * 2.5, 3); c.stroke(line(scoop)); }, "#000", 0.42, 2.2, "multiply");
    seam(s, line(scoop), { depth: 1, width: 1.2 });
    relief(s, (c) => { c.lineWidth = 8; c.translate(-side * 3, -3); c.stroke(line(scoop)); }, true, 0.25, 2.5);
    doubleStitch(s, line(offsetPolyline(scoop, -side * 3.5)), line(offsetPolyline(scoop, -side * 9)), cw.thread);
    rivet(s, top[0] - side * 2, wb + 5, 3.6, cw.hardware === "horn" ? "brass" : cw.hardware);
    rivet(s, bot[0] - side * 9, yEnd - 4, 3.6, cw.hardware === "horn" ? "brass" : cw.hardware);
  }
  // coin pocket on wearer's right (viewer's left)
  {
    const x0 = -(W - 16);
    const x1 = -(W - 72);
    const p = polygon([[x0, wb + 6], [x1, wb + 6], [x1 + 2, wb + 62], [x0 + 6, wb + 62]]);
    panel(s, p, { lift: 0.2, shadow: 0.32 });
    stitch(s, line([[x0 + 4, wb + 12], [x1 - 1, wb + 12]]), cw.thread, { len: 2.4 });
    doubleStitch(s, line([[x1 + 1, wb + 10], [x1 + 3, wb + 60], [x0 + 6, wb + 60]]), line([[x1 + 4, wb + 10], [x1 + 6, wb + 57], [x0 + 8, wb + 57]]), cw.thread, { len: 2.4 });
    if (cw.hardware !== "horn") {
      rivet(s, x0 + 2, wb + 9, 2.8, cw.hardware);
      rivet(s, x1 - 1, wb + 9, 2.8, cw.hardware);
    }
  }
  // fly
  {
    seam(s, line([[0, wb], [0, yc - 6]]), { depth: 1.1 });
    const j: P[] = [[34, wb + 2], [34, yc - 62], ...quadPts([34, yc - 62], [34, yc - 14], [3, yc - 10], 14)];
    const fly = polygon([[0, wb], ...j, [0, yc - 8]]);
    panel(s, fly, { lift: 0.08, shadow: 0.1 });
    doubleStitch(s, line(j), line(offsetPolyline(j, 5)), cw.thread);
    bartack(s, 6, yc - 18, 10, 0.5, cw.thread);
    bartack(s, 6, yc - 34, 10, 0.5, cw.thread);
  }
  if (spec.sideAdjusters) {
    waistband(s, g, cw, [13, wb - 4]);
    waistOpening(s, g, cw, shade(cw.secondary, -0.35));
    for (const side of [1, -1] as const) {
      const x = side * (W - 22);
      const tab = new Path2D();
      tab.roundRect(x - 16, wb * 0.25, 32, wb * 0.5, 4);
      panel(s, tab, { lift: 0.3, shadow: 0.35 });
      stitch(s, tab, cw.thread, { len: 2 });
      const buckle = new Path2D();
      buckle.roundRect(x - side * 12 - 5, wb * 0.18, 10, wb * 0.64, 2);
      s.a.save();
      s.a.lineWidth = 2.2;
      s.a.strokeStyle = "#8D8F93";
      s.a.stroke(buckle);
      s.a.restore();
      s.m.save();
      s.m.lineWidth = 2.2;
      s.m.strokeStyle = "rgb(255,80,255)";
      s.m.stroke(buckle);
      s.m.restore();
      s.h.save();
      s.h.lineWidth = 2.2;
      s.h.strokeStyle = "#eee";
      s.h.stroke(buckle);
      s.h.restore();
    }
  } else {
    waistband(s, g, cw, [13, wb - 4]);
    waistOpening(s, g, cw, shade(cw.secondary, -0.35));
    for (const side of [1, -1] as const) {
      beltLoop(s, side * (W - 108), wb, cw);
      beltLoop(s, side * (W - 12), wb, cw);
    }
  }
  button(s, 0, wb / 2 + 4, 8.5, cw.hardware, "B");
  hemFinish(s, g, cw.thread);
}

function leatherPatch(s: Surface, x: number, y: number, w: number, h: number, cw: Colorway) {
  const p = new Path2D();
  p.roundRect(x - w / 2, y - h / 2, w, h, 2);
  panel(s, p, { lift: 0.35, shadow: 0.45, dx: 0.8, dy: 1.6 });
  const leather = "#9B7F62";
  s.a.save();
  s.a.clip(p);
  const g = s.a.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, shade(leather, 0.1));
  g.addColorStop(1, shade(leather, -0.18));
  s.a.fillStyle = g;
  s.a.fillRect(x - w / 2, y - h / 2, w, h);
  // pebble grain
  for (let i = 0; i < 900; i++) {
    const gx = x - w / 2 + (fbm(i * 1.7, 3.1, 1, 9) * 1.37 % 1) * w;
    const gy = y - h / 2 + (fbm(5.3, i * 1.3, 1, 4) * 1.91 % 1) * h;
    s.a.fillStyle = rgba(i % 2 ? "#000000" : "#ffffff", 0.05);
    s.a.beginPath();
    s.a.arc(gx, gy, 0.5 + (i % 3) * 0.2, 0, Math.PI * 2);
    s.a.fill();
  }
  // burnished edge
  s.a.strokeStyle = rgba(shade(leather, -0.5), 0.6);
  s.a.lineWidth = 2;
  s.a.stroke(p);
  s.a.restore();
  s.m.save();
  s.m.fillStyle = "rgb(255,150,0)";
  s.m.fill(p);
  s.m.restore();
  const inner = new Path2D();
  inner.roundRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 1.5);
  stitch(s, inner, shade(cw.thread, -0.1), { len: 2.2, gap: 1.1 });
  embossText(s, "BAGDATLI", x, y + 0.5, h * 0.19, { deboss: true, color: rgba(shade(leather, -0.55), 0.85), spacing: h * 0.035, weight: 600 });
}

function paintJeansBack(s: Surface, g: PantGeom, spec: JeansSpec, cw: Colorway) {
  const { W, wb, yc, L } = g.f;
  const wash = cw.wash ?? 0;
  const light = cw.secondary;
  s.fillFabric("denim", cw, { seed: 13 });
  edgeShade(s, g, cw.base, 0.42);
  const wa = 0.035 + wash * 0.6;
  for (const side of [1, -1] as const) {
    tone(s, (c) => {
      c.beginPath();
      c.ellipse(side * W * 0.46, wb + 250, 85, 70, 0, 0, Math.PI * 2);
      c.fill();
    }, light, wa * 0.45, 32, "screen");
    tone(s, (c) => {
      c.beginPath();
      c.ellipse(side * g.xc(yc + 190), yc + 200, 60, 140, 0, 0, Math.PI * 2);
      c.fill();
    }, light, wa * 0.35, 30, "screen");
    // honeycombs behind the knee
    for (let i = 0; i < 4; i++) {
      const y = g.K + 30 + i * 16;
      const pts: P[] = [
        [side * (g.inner(y) + 22), y + 6],
        [side * g.xc(y), y - 4 + (i % 2) * 6],
        [side * (g.outer(y) - 22), y + 6],
      ];
      tone(s, (c) => { c.lineWidth = 6; c.lineCap = "round"; c.stroke(curve(pts)); }, light, wa * (0.42 - i * 0.07), 4, "screen");
      relief(s, (c) => { c.lineWidth = 5; c.stroke(curve(pts)); }, false, 0.14, 3);
    }
  }
  tone(s, (c) => c.fillRect(-W * 2, L - 40, W * 4, 40), shade(cw.base, -0.5), 0.18, 16, "multiply");
  legFolds(s, g, 0.8, 9);
  if (spec.crease) crease(s, g, cw.base);

  for (const side of [1, -1] as const) {
    const os = g.outseam(side, 4, wb + 6, L - 8);
    seam(s, line(os), { depth: 0.7 });
    const is = g.inseam(side, 4, yc + 14, L - 8);
    seam(s, line(is), { depth: 0.5 });
    stitch(s, line(offsetPolyline(is, -side * 3)), cw.thread, { len: 2.8 });
  }

  // yoke
  const yokeL: P = [-(g.outer(wb + 62) - 2), wb + 62];
  const yokeR: P = [g.outer(wb + 62) - 2, wb + 62];
  const yokeC: P = [0, wb + 108];
  const yoke = line([yokeL, yokeC, yokeR]);
  seam(s, yoke, { depth: 1 });
  doubleStitch(s, line([[yokeL[0], yokeL[1] + 4], [0, yokeC[1] + 4], [yokeR[0], yokeR[1] + 4]]), line([[yokeL[0], yokeL[1] + 10], [0, yokeC[1] + 10], [yokeR[0], yokeR[1] + 10]]), cw.thread);
  // centre back seam (felled)
  seam(s, line([[0, wb], [0, yc - 4]]), { depth: 1 });
  doubleStitch(s, line([[3, yokeC[1] + 4], [3, yc - 8]]), line([[8, yokeC[1] + 8], [8, yc - 12]]), cw.thread);

  // back pockets — clean, no decorative arcs
  for (const side of [1, -1] as const) {
    const cx = side * W * 0.47;
    const top = wb + 118;
    const ang = side * -0.06;
    const pts: P[] = [[-70, 0], [70, 0], [66, 140], [0, 168], [-66, 140]];
    const rot = (p: P): P => [cx + p[0] * Math.cos(ang) - p[1] * Math.sin(ang), top + p[0] * Math.sin(ang) + p[1] * Math.cos(ang)];
    const poly = pts.map(rot);
    const pocket = polygon(poly);
    panel(s, pocket, { lift: 0.22, shadow: 0.34 });
    const inset = (d: number) => {
      const ip: P[] = [[-70 + d, d * 0.2], [70 - d, d * 0.2], [66 - d, 140 - d * 0.4], [0, 168 - d * 1.2], [-66 + d, 140 - d * 0.4]].map((p) => rot(p as P));
      return polygon(ip);
    };
    doubleStitch(s, inset(3), inset(8), cw.thread);
    // top hem
    const h1 = line([rot([-70, 18]), rot([70, 18])]);
    seam(s, line([rot([-70, 24]), rot([70, 24])]), { depth: 0.4 });
    stitch(s, h1, cw.thread);
    bartack(s, rot([-66, 6])[0], rot([-66, 6])[1], 8, Math.PI / 2 + ang, cw.thread);
    bartack(s, rot([66, 6])[0], rot([66, 6])[1], 8, Math.PI / 2 + ang, cw.thread);
  }

  waistband(s, g, cw, [4, wb - 4]);
  seam(s, line([[0, 0], [0, wb]]), { depth: 0.8 });
  if (!spec.sideAdjusters) {
    beltLoop(s, 0, wb, cw);
    for (const side of [1, -1] as const) {
      beltLoop(s, side * (W - 108), wb, cw);
      beltLoop(s, side * (W - 12), wb, cw);
    }
    leatherPatch(s, W - 64, wb / 2 + 1, 72, 40, cw);
  } else {
    // tonal woven tab instead of leather on tailored denim
    const tab = new Path2D();
    tab.rect(W - 92, 8, 46, wb - 16);
    panel(s, tab, { lift: 0.2, shadow: 0.3 });
    s.a.fillStyle = shade(cw.base, 0.08);
    s.a.fill(tab);
    embossText(s, "BAGDATLI", W - 69, wb / 2, 5.4, { color: shade(cw.base, 0.45), spacing: 0.9 });
  }
  hemFinish(s, g, cw.thread);
}

export function jeansPiece(spec: JeansSpec, cw: Colorway): Piece {
  const g = new PantGeom(JEANS_FITS[spec.leg]);
  const { W, wb } = g.f;
  return {
    name: "main",
    outline: g.outline(),
    bounds: g.bounds(),
    radius: 62,
    offset: { x: 0, y: 0, z: 0 },
    paint(side, s) {
      if (side === "front") paintJeansFront(s, g, spec, cw);
      else paintJeansBack(s, g, spec, cw);
    },
    detail: { x: -(W - 60), y: wb + 40, w: 150, side: "front" },
    foldCrop: { side: "back", rect: { x: -30, y: -6, w: 290, h: 210 } },
  };
}

// ─────────────────────────── set bottoms ───────────────────────────

function paintSetBottom(side: "front" | "back", s: Surface, g: PantGeom, kind: BottomKind, fabric: FabricKind, cw: Colorway) {
  const { W, wb, yc, L, cuff } = g.f;
  s.fillFabric(fabric, cw, { seed: side === "front" ? 21 : 23 });
  edgeShade(s, g, cw.base, fabric === "tricot" ? 0.5 : 0.36);
  // soft highlights down the thigh (cloth catching light)
  for (const sd of [1, -1] as const) {
    tone(s, (c) => {
      c.beginPath();
      c.ellipse(sd * g.xc(yc + 160), yc + 220, 50, 220, 0, 0, Math.PI * 2);
      c.fill();
    }, "#ffffff", fabric === "tricot" ? 0.09 : 0.05, 40, "screen");
  }
  const elastic = kind !== "knit-trouser";
  legFolds(s, g, fabric === "knit" ? 0.7 : 1.1, side === "front" ? 3 : 4, kind !== "jogger");

  if (kind === "knit-trouser") crease(s, g, cw.base);

  // outseams / inseams
  for (const sd of [1, -1] as const) {
    seam(s, line(g.outseam(sd, 3, wb + 4, L - (cuff ?? 10))), { depth: 0.6 });
    seam(s, line(g.inseam(sd, 3, yc + 14, L - (cuff ?? 10))), { depth: 0.45 });
  }

  // track piping along the outseam
  if (kind === "track-pant") {
    for (const sd of [1, -1] as const) {
      const pts = g.outseam(sd, 9, wb, L - 6);
      const p = line(pts);
      s.a.save();
      s.a.strokeStyle = cw.trim ?? "#EAE3D5";
      s.a.lineWidth = 5;
      s.a.stroke(p);
      s.a.strokeStyle = "rgba(255,255,255,0.18)";
      s.a.lineWidth = 1.4;
      s.a.translate(-sd * 0.8, 0);
      s.a.stroke(p);
      s.a.restore();
      s.h.save();
      s.h.strokeStyle = "rgba(255,255,255,0.5)";
      s.h.lineWidth = 5;
      s.h.stroke(p);
      s.h.restore();
      seam(s, line(g.outseam(sd, 12, wb, L - 6)), { depth: 0.5, width: 1 });
      seam(s, line(g.outseam(sd, 6, wb, L - 6)), { depth: 0.5, width: 1 });
    }
  }

  // waistband
  const band = polygon([[-g.outer(0), 0], [g.outer(0), 0], [g.outer(wb), wb], [-g.outer(wb), wb]]);
  if (elastic) {
    s.fillFabricInPath(band, fabric === "cotton" ? "cotton" : fabric, cw, { tone: -0.02, seed: 41 });
    // gathers
    for (let x = -g.outer(0) + 4; x < g.outer(0) - 4; x += 9 + Math.sin(x) * 2.5) {
      relief(s, (c) => { c.lineWidth = 3.2; c.beginPath(); c.moveTo(x, 2); c.lineTo(x + Math.sin(x * 3) * 1.2, wb - 3); c.stroke(); }, false, 0.3, 1.4);
      tone(s, (c) => { c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, 3); c.lineTo(x, wb - 4); c.stroke(); }, "#000", 0.07, 1.4);
    }
    panel(s, band, { lift: 0.12, shadow: 0.32 });
    for (const y of [5, wb / 2, wb - 5]) stitch(s, line([[-g.outer(y) + 3, y], [g.outer(y) - 3, y]]), cw.thread, { len: 2.6 });
  } else {
    panel(s, band, { lift: 0.14, shadow: 0.3 });
    for (const y of [4, wb - 4]) stitch(s, line([[-g.outer(y) + 3, y], [g.outer(y) - 3, y]]), cw.thread, { len: 2.6 });
  }
  seam(s, line([[-g.outer(wb), wb], [g.outer(wb), wb]]), { depth: 0.9 });

  if (side === "front") {
    waistOpening(s, g, cw, shade(cw.base, -0.35), 12);
    // side pockets
    for (const sd of [1, -1] as const) {
      const a: P = [sd * (W - 50), wb + 2];
      const yb = kind === "drawstring-trouser" ? wb + 150 : wb + 170;
      const b: P = [sd * (g.outer(yb) - 3), yb];
      const pts = kind === "drawstring-trouser" ? [a, b] : quadPts(a, [sd * (W - 35), wb + 120], b, 16);
      tone(s, (c) => { c.lineWidth = 5; c.translate(sd * 2, 2.5); c.stroke(line(pts)); }, "#000", 0.32, 2.2, "multiply");
      seam(s, line(pts), { depth: 0.9, width: 1.2 });
      relief(s, (c) => { c.lineWidth = 6; c.translate(-sd * 3, -2); c.stroke(line(pts)); }, true, 0.2, 2.5);
      stitch(s, line(offsetPolyline(pts, -sd * 5)), cw.thread, { len: 2.6 });
      bartack(s, a[0] - sd * 3, a[1] + 6, 7, Math.PI / 2, cw.thread);
    }
    // faux fly on trousers
    if (kind === "knit-trouser" || kind === "drawstring-trouser") {
      seam(s, line([[0, wb], [0, yc - 6]]), { depth: 0.8 });
      const j: P[] = [[30, wb + 2], [30, yc - 60], ...quadPts([30, yc - 60], [30, yc - 16], [3, yc - 12], 12)];
      stitch(s, line(j), cw.thread, { len: 2.6 });
    } else {
      seam(s, line([[0, wb], [0, yc - 6]]), { depth: 0.6 });
    }
    // drawcords
    if (kind !== "knit-trouser") {
      eyelet(s, -16, wb * 0.55, 3.6, cw.hardware);
      eyelet(s, 16, wb * 0.55, 3.6, cw.hardware);
      const cord = kind === "track-pant" ? (cw.trim ?? cw.base) : shade(cw.base, 0.06);
      drawcord(s, [[-16, wb * 0.55], [-21, wb + 50], [-27, wb + 130], [-22, wb + 205]], cord, cw.hardware, { width: kind === "drawstring-trouser" ? 6 : 8 });
      drawcord(s, [[16, wb * 0.55], [22, wb + 60], [20, wb + 150], [27, wb + 222]], cord, cw.hardware, { width: kind === "drawstring-trouser" ? 6 : 8 });
    } else {
      // knit trouser: flat band with a tonal internal drawcord tip peeking out
      eyelet(s, -12, wb / 2, 2.8, cw.hardware === "horn" ? "brass" : cw.hardware);
      eyelet(s, 12, wb / 2, 2.8, cw.hardware === "horn" ? "brass" : cw.hardware);
      drawcord(s, [[-12, wb / 2], [-16, wb + 40], [-12, wb + 110]], shade(cw.base, 0.08), "brass", { width: 5, aglet: 12 });
      drawcord(s, [[12, wb / 2], [17, wb + 50], [14, wb + 120]], shade(cw.base, 0.08), "brass", { width: 5, aglet: 12 });
    }
  } else {
    seam(s, line([[0, 0], [0, yc - 4]]), { depth: 0.8 });
    stitch(s, line([[4, wb + 4], [4, yc - 10]]), cw.thread, { len: 2.6 });
    if (kind === "knit-trouser" || kind === "drawstring-trouser" || kind === "track-pant") {
      // jetted back pocket on the right
      const x = W * 0.46;
      const y = wb + 85;
      const welt = new Path2D();
      welt.rect(x - 62, y - 4, 124, 8);
      tone(s, (c) => c.fill(welt), "#000", 0.3, 1.4, "multiply");
      seam(s, line([[x - 62, y], [x + 62, y]]), { depth: 1.2, width: 1.4 });
      stitch(s, welt, cw.thread, { len: 2.4 });
      if (kind === "drawstring-trouser") {
        sewButton(s, x, y + 16, 5, cw.hardware === "horn" ? "#5A4535" : shade(cw.base, -0.2));
      }
    } else {
      // patch pocket
      const x = W * 0.45;
      const y = wb + 70;
      const p = new Path2D();
      p.roundRect(x - 68, y, 136, 150, [0, 0, 14, 14]);
      panel(s, p, { lift: 0.18, shadow: 0.3 });
      const inner = new Path2D();
      inner.roundRect(x - 64, y + 4, 128, 142, [0, 0, 12, 12]);
      stitch(s, inner, cw.thread, { len: 2.6 });
      stitch(s, line([[x - 66, y + 18], [x + 66, y + 18]]), cw.thread, { len: 2.6 });
    }
    // small woven brand tab on the back waistband
    const tab = new Path2D();
    tab.rect(-W + 50, wb + 2, 30, 14);
    panel(s, tab, { lift: 0.2, shadow: 0.25 });
    s.a.fillStyle = shade(cw.base, isLight(cw.base) ? -0.15 : 0.18);
    s.a.fill(tab);
    embossText(s, "BAGDATLI", -W + 65, wb + 9.5, 3.4, { color: shade(cw.base, isLight(cw.base) ? -0.5 : 0.55), spacing: 0.45 });
  }

  // hems / cuffs
  if (cuff) {
    for (const sd of [1, -1] as const) {
      const pts: P[] = [];
      for (let y = L - cuff; y <= L; y += 5) pts.push([sd * g.outer(y), y]);
      for (let y = L; y >= L - cuff; y -= 5) pts.push([sd * g.inner(y), y]);
      const cuffPath = polygon(pts);
      s.fillFabricInPath(cuffPath, fabric, cw, { rib: 2.4, seed: 51 });
      seam(s, line([[sd * (g.inner(L - cuff) - 2), L - cuff], [sd * (g.outer(L - cuff) + 2), L - cuff]]), { depth: 1.1 });
      // gathering above the cuff
      for (let i = 0; i < 5; i++) {
        const y = L - cuff - 6 - i * 13;
        const xi = g.inner(y);
        const xo = g.outer(y);
        relief(s, (c) => {
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(sd * (xi + 4), y + (i % 2) * 4);
          c.quadraticCurveTo(sd * ((xi + xo) / 2), y - 8 + (i % 2) * 10, sd * (xo - 4), y + 3);
          c.stroke();
        }, false, 0.22, 3.5);
      }
    }
  } else {
    hemFinish(s, g, cw.thread, kind === "sweatpant-wide" ? 26 : 20);
  }
}

export function setBottomPiece(kind: BottomKind, fabric: FabricKind, cw: Colorway, yOffset: number): Piece {
  const g = new PantGeom(SET_FITS[kind]);
  const { W, wb } = g.f;
  return {
    name: "bottom",
    outline: g.outline(),
    bounds: g.bounds(),
    radius: 64,
    // flatten the waist so it sits neatly beneath the top
    zScale: (_x, y) => 0.45 + 0.55 * Math.min(1, Math.max(0, (y - 20) / 170)),
    offset: { x: 0, y: yOffset, z: -18 },
    paint(side, s) {
      paintSetBottom(side, s, g, kind, fabric, cw);
    },
    detail: { x: 0, y: wb + 40, w: 150, side: "front" },
    foldCrop: { side: "front", rect: { x: -W * 0.9, y: -6, w: W * 1.8, h: W * 1.8 * 0.72 } },
  };
}
