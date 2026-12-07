/**
 * Tops for the matching sets: hoodies, crewneck, knit polo, camp shirt, track jacket.
 */
import {
  bartack, doubleStitch, drawcord, embossText, eyelet, panel, relief, seam, sewButton, stitch, tone, wovenLabel, zipPull, zipper,
} from "./draw";
import { curve, line, lerpP, polygon, quadPts, type P } from "./geom";
import { isLight, shade } from "./noise";
import type { Piece } from "./piece";
import type { Surface } from "./surface";
import type { Colorway, FabricKind, TopKind } from "./types";

interface TopFit {
  C: number; // chest half width
  BL: number; // body length from top of shoulder
  S: number; // shoulder point x
  sy: number; // shoulder point y
  neckW: number;
  a: number; // sleeve hang angle (rad)
  sleeveW: number;
  sleeveLen: number; // from underarm level to cuff
  cuffW: number;
  rib: number; // rib height at hem/cuffs (0 = hemmed)
  uy: number; // underarm y
  collar: "hood" | "crew" | "polo" | "camp" | "stand";
}

const FITS: Record<TopKind, TopFit> = {
  "zip-hoodie": { C: 300, BL: 720, S: 262, sy: 42, neckW: 100, a: 0.25, sleeveW: 182, sleeveLen: 440, cuffW: 98, rib: 70, uy: 268, collar: "hood" },
  hoodie: { C: 296, BL: 710, S: 258, sy: 42, neckW: 98, a: 0.25, sleeveW: 180, sleeveLen: 440, cuffW: 96, rib: 70, uy: 266, collar: "hood" },
  crewneck: { C: 308, BL: 660, S: 272, sy: 40, neckW: 96, a: 0.27, sleeveW: 186, sleeveLen: 420, cuffW: 98, rib: 78, uy: 276, collar: "crew" },
  "knit-polo": { C: 282, BL: 700, S: 238, sy: 44, neckW: 90, a: 0.22, sleeveW: 168, sleeveLen: 455, cuffW: 88, rib: 55, uy: 250, collar: "polo" },
  "camp-shirt": { C: 296, BL: 745, S: 252, sy: 42, neckW: 92, a: 0.34, sleeveW: 190, sleeveLen: 135, cuffW: 182, rib: 0, uy: 255, collar: "camp" },
  "track-jacket": { C: 286, BL: 700, S: 242, sy: 42, neckW: 92, a: 0.23, sleeveW: 172, sleeveLen: 450, cuffW: 90, rib: 60, uy: 256, collar: "stand" },
};

export function topLength(kind: TopKind) {
  return FITS[kind].BL;
}

class TopGeom {
  d: P;
  nOut: P;
  Q: P;
  Qtop: P;
  Ao: P;
  O: P;
  I: P;
  Ai: P;
  U: P;
  P: P;
  N: P;
  constructor(public f: TopFit) {
    const { a, C, uy, sleeveW, sleeveLen, cuffW, rib, S, sy, neckW } = f;
    this.d = [Math.sin(a), Math.cos(a)];
    this.nOut = [Math.cos(a), -Math.sin(a)];
    this.U = [C, uy];
    this.Q = [C + this.nOut[0] * sleeveW, uy + this.nOut[1] * sleeveW];
    this.Qtop = [this.Q[0] - this.d[0] * 55, this.Q[1] - this.d[1] * 55];
    const ribIn = rib ? 10 : 0;
    this.Ao = [this.Q[0] + this.d[0] * (sleeveLen - rib), this.Q[1] + this.d[1] * (sleeveLen - rib)];
    const Oraw: P = [this.Q[0] + this.d[0] * sleeveLen, this.Q[1] + this.d[1] * sleeveLen];
    this.O = [Oraw[0] - this.nOut[0] * ribIn, Oraw[1] - this.nOut[1] * ribIn];
    this.I = [this.O[0] - this.nOut[0] * cuffW, this.O[1] - this.nOut[1] * cuffW];
    const aboveW = rib ? cuffW + ribIn * 2 + 4 : cuffW;
    this.Ai = [this.Ao[0] - this.nOut[0] * aboveW, this.Ao[1] - this.nOut[1] * aboveW];
    this.P = [S, sy];
    this.N = [neckW, 2];
  }
  rightHalf(): P[] {
    const f = this.f;
    const pts: P[] = [];
    if (f.collar === "hood") {
      pts.push([0, -282], ...quadPts([0, -282], [150, -275], [158, -110], 10).slice(1), ...quadPts([158, -110], [165, -20], [this.N[0] + 42, 14], 8).slice(1));
    } else if (f.collar === "stand") {
      pts.push([0, -40], [this.N[0] - 10, -38], [this.N[0] + 2, -6], [this.N[0] + 6, 2]);
    } else {
      pts.push(...quadPts([0, -6], [this.N[0] * 0.55, -6], this.N, 8));
    }
    // shoulder & cap
    pts.push(...quadPts(pts[pts.length - 1], lerpP(pts[pts.length - 1], this.P, 0.5), this.P, 4).slice(1));
    const capCtrl: P = [this.Qtop[0] - 25, this.P[1] + 4];
    pts.push(...quadPts(this.P, capCtrl, this.Qtop, 14).slice(1));
    pts.push(this.Q, this.Ao, this.O, this.I, this.Ai);
    // inner sleeve up to the underarm, slight curve
    pts.push(...quadPts(this.Ai, lerpP(this.Ai, this.U, 0.5).map((v, i) => v + (i === 0 ? 6 : 0)) as P, this.U, 10).slice(1));
    const { C, BL, rib } = f;
    if (rib) {
      pts.push([C, BL - rib], [C - 12, BL]);
    } else {
      pts.push([C + 4, BL]);
    }
    pts.push([0, BL]);
    return pts;
  }
  outline() {
    const r = this.rightHalf();
    const l = [...r].reverse().map(([x, y]) => [-x, y] as P);
    return polygon([...r.slice(0, -1), ...l]);
  }
  bounds(margin = 12) {
    const r = this.rightHalf();
    const maxX = Math.max(...r.map((p) => p[0]));
    const minY = Math.min(...r.map((p) => p[1]));
    const maxY = Math.max(...r.map((p) => p[1]));
    return { x: -maxX - margin, y: minY - margin, w: (maxX + margin) * 2, h: maxY - minY + margin * 2 };
  }
  sleevePath(side: 1 | -1) {
    const pts: P[] = [this.Qtop, this.Q, this.Ao, this.O, this.I, this.Ai, this.U, this.P].map(([x, y]) => [side * x, y]);
    return polygon(pts);
  }
  cuffPath(side: 1 | -1) {
    return polygon([this.Ao, this.O, this.I, this.Ai].map(([x, y]) => [side * x, y] as P));
  }
}

function bodyShade(s: Surface, g: TopGeom, out: Path2D, cw: Colorway, fabric: FabricKind) {
  s.a.save();
  s.a.clip(out);
  tone(s, (c) => { c.lineWidth = 50; c.stroke(out); }, shade(cw.base, -0.55), fabric === "tricot" ? 0.5 : 0.38, 24, "multiply");
  // gap/underarm shadow
  for (const sd of [1, -1] as const) {
    tone(s, (c) => {
      c.lineWidth = 22;
      c.stroke(line([[sd * g.U[0], g.U[1]], [sd * g.Ai[0], g.Ai[1]]]));
      c.stroke(line([[sd * g.U[0], g.U[1]], [sd * g.f.C, g.f.BL]]));
    }, shade(cw.base, -0.6), 0.32, 12, "multiply");
    // soft highlight on chest & sleeve top
    tone(s, (c) => { c.beginPath(); c.ellipse(sd * g.f.C * 0.45, 230, 120, 170, 0, 0, Math.PI * 2); c.fill(); }, "#fff", fabric === "tricot" ? 0.08 : 0.045, 50, "screen");
  }
  s.a.restore();
}

function drape(s: Surface, g: TopGeom, intensity: number) {
  const { C, BL, uy } = g.f;
  for (const sd of [1, -1] as const) {
    // folds from underarm toward the waist
    for (let i = 0; i < 3; i++) {
      const pts: P[] = [[sd * (C - 10), uy + 30 + i * 40], [sd * (C - 70 - i * 15), uy + 140 + i * 50], [sd * (C - 90 - i * 20), BL - 140 + i * 30]];
      relief(s, (c) => { c.lineWidth = 10; c.stroke(curve(pts)); }, false, 0.14 * intensity, 8);
      relief(s, (c) => { c.lineWidth = 8; c.translate(-sd * 9, 0); c.stroke(curve(pts)); }, true, 0.1 * intensity, 7);
    }
    // sleeve twist folds
    for (let i = 0; i < 4; i++) {
      const t = 0.25 + i * 0.17;
      const a = lerpP(g.Q, g.Ao, t);
      const b = lerpP(g.U, g.Ai, t + 0.05);
      const m = lerpP(a, b, 0.5);
      const pts: P[] = [[sd * a[0], a[1]], [sd * (m[0] + 6), m[1] + 14 * (i % 2 ? 1 : -1)], [sd * b[0], b[1]]];
      relief(s, (c) => { c.lineWidth = 9; c.stroke(curve(pts)); }, false, 0.15 * intensity, 6);
    }
  }
}

function ribBands(s: Surface, g: TopGeom, fabric: FabricKind, cw: Colorway) {
  const { C, BL, rib } = g.f;
  if (!rib) return;
  for (const sd of [1, -1] as const) {
    const cuff = g.cuffPath(sd);
    s.fillFabricInPath(cuff, fabric, cw, { rib: 2.4, seed: 61 });
    seam(s, line([[sd * g.Ao[0], g.Ao[1]], [sd * g.Ai[0], g.Ai[1]]]), { depth: 1.1 });
    tone(s, (c) => { c.lineWidth = 16; c.stroke(cuff); }, "#000", 0.16, 9, "multiply");
  }
  const hem = polygon([[-C, BL - rib], [C, BL - rib], [C - 12, BL], [-(C - 12), BL]]);
  s.fillFabricInPath(hem, fabric, cw, { rib: 2.4, seed: 63 });
  seam(s, line([[-C, BL - rib], [C, BL - rib]]), { depth: 1.1 });
  tone(s, (c) => { c.fillRect(-C, BL - 14, C * 2, 14); }, "#000", 0.12, 6, "multiply");
}

function armholeSeams(s: Surface, g: TopGeom, cw: Colorway) {
  for (const sd of [1, -1] as const) {
    const pts: P[] = quadPts([sd * g.P[0], g.P[1]], [sd * (g.P[0] + 30), (g.P[1] + g.U[1]) * 0.55], [sd * g.U[0], g.U[1]], 16);
    seam(s, line(pts), { depth: 0.9 });
    stitch(s, line(pts.map(([x, y]) => [x + sd * 4, y])), cw.thread, { len: 2.6 });
  }
}

function piping(s: Surface, g: TopGeom, cw: Colorway) {
  for (const sd of [1, -1] as const) {
    const pts: P[] = [
      ...quadPts([sd * (g.P[0] + 6), g.P[1] + 8], [sd * (g.Qtop[0] - 30), g.P[1] + 14], [sd * (g.Qtop[0] - 8), g.Qtop[1] + 4], 12),
      [sd * (g.Q[0] - 8 * Math.cos(g.f.a)), g.Q[1] + 8 * Math.sin(g.f.a)],
      [sd * (g.Ao[0] - 9 * Math.cos(g.f.a)), g.Ao[1] + 9 * Math.sin(g.f.a)],
    ];
    const p = line(pts);
    s.a.save();
    s.a.strokeStyle = cw.trim ?? "#EAE3D5";
    s.a.lineWidth = 5;
    s.a.lineJoin = "round";
    s.a.stroke(p);
    s.a.restore();
    s.h.save();
    s.h.strokeStyle = "rgba(255,255,255,0.5)";
    s.h.lineWidth = 5;
    s.h.stroke(p);
    s.h.restore();
  }
}

function paintTop(side: "front" | "back", s: Surface, g: TopGeom, kind: TopKind, fabric: FabricKind, cw: Colorway, brand: boolean) {
  const f = g.f;
  const { C, BL, rib, neckW } = f;
  const out = g.outline();
  s.fillFabric(fabric, cw, { seed: side === "front" ? 71 : 73 });
  bodyShade(s, g, out, cw, fabric);
  drape(s, g, fabric === "cotton" ? 1.3 : fabric === "knit" ? 0.7 : 1);
  if (kind !== "camp-shirt" && kind !== "knit-polo") armholeSeams(s, g, cw);
  else {
    for (const sd of [1, -1] as const) {
      const pts = quadPts([sd * g.P[0], g.P[1]], [sd * (g.P[0] + 26), (g.P[1] + g.U[1]) * 0.55], [sd * g.U[0], g.U[1]], 16);
      seam(s, line(pts), { depth: 0.7 });
    }
  }
  ribBands(s, g, fabric, cw);
  if (kind === "track-jacket") piping(s, g, cw);
  // shoulder seams
  for (const sd of [1, -1] as const) seam(s, line([[sd * (neckW + 4), 4], [sd * g.P[0], g.P[1]]]), { depth: 0.6 });

  if (kind === "camp-shirt") {
    for (const sd of [1, -1] as const) {
      // sleeve hem fold
      const a = lerpP(g.O, g.Q, 0.16);
      const b = lerpP(g.I, g.U, 0.16);
      seam(s, line([[sd * a[0], a[1]], [sd * b[0], b[1]]]), { depth: 0.5 });
      const a2 = lerpP(g.O, g.Q, 0.12);
      const b2 = lerpP(g.I, g.U, 0.12);
      stitch(s, line([[sd * a2[0], a2[1]], [sd * b2[0], b2[1]]]), cw.thread, { len: 2.4 });
    }
    // shirt hem
    stitch(s, line([[-C, BL - 12], [C, BL - 12]]), cw.thread, { len: 2.4 });
    tone(s, (c) => c.fillRect(-C - 10, BL - 8, C * 2 + 20, 8), "#000", 0.1, 3, "multiply");
  }

  if (side === "front") {
    paintTopFront(s, g, kind, fabric, cw, brand);
  } else {
    paintTopBack(s, g, kind, fabric, cw);
  }
}

function neckInterior(s: Surface, front: P[], cw: Colorway, label = true) {
  // the inside of the back of the garment, visible through the neck opening
  const top = front[0][1];
  const inner = polygon([...front, ...quadPts(front[front.length - 1], [0, top - 12], front[0], 10).slice(1)]);
  tone(s, (c) => c.fill(inner), shade(cw.base, -0.65), 0.55, 3, "multiply");
  tone(s, (c) => c.fill(inner), "#000", 0.12, 14, "multiply");
  relief(s, (c) => c.fill(inner), false, 0.35, 6);
  if (label) wovenLabel(s, 0, top + 30, 44, 18);
}

function paintTopFront(s: Surface, g: TopGeom, kind: TopKind, fabric: FabricKind, cw: Colorway, brand: boolean) {
  const { C, BL, rib, neckW, collar } = g.f;
  const hw = cw.hardware;
  const zipBottom = rib ? BL - 4 : BL;

  if (collar === "hood") {
    // hood face opening: interior lining visible
    const open: P[] = [
      [0, kind === "zip-hoodie" ? 62 : 70],
      ...quadPts([0, 70], [-110, 40], [-112, -120], 12).slice(1),
      ...quadPts([-112, -120], [-100, -235], [0, -238], 10).slice(1),
      ...quadPts([0, -238], [100, -235], [112, -120], 10).slice(1),
      ...quadPts([112, -120], [110, 40], [0, 70], 12).slice(1),
    ];
    const opening = polygon(open);
    tone(s, (c) => c.fill(opening), shade(cw.base, -0.7), 0.62, 4, "multiply");
    tone(s, (c) => { c.beginPath(); c.ellipse(0, -60, 70, 140, 0, 0, Math.PI * 2); c.fill(); }, "#000", 0.25, 30, "multiply");
    relief(s, (c) => c.fill(opening), false, 0.45, 8);
    wovenLabel(s, 0, 12, 40, 16);
    // hood rim
    const rim = new Path2D();
    rim.addPath(opening);
    panel(s, opening, { lift: -0.05, shadow: 0.35, dx: 0, dy: 2 });
    relief(s, (c) => { c.lineWidth = 26; c.stroke(opening); }, true, 0.3, 6);
    stitch(s, line(open.map(([x, y]) => [x * 1.1, y * 1.04 + (y > 0 ? 6 : 0)])), cw.thread, { len: 2.8 });
    // hood seam over shoulder
    for (const sd of [1, -1] as const) {
      seam(s, curve([[sd * 120, 50], [sd * 150, -30], [sd * 152, -140]]), { depth: 0.6 });
      relief(s, (c) => { c.lineWidth = 20; c.stroke(curve([[sd * 135, 40], [sd * 150, -80], [sd * 120, -220]])); }, true, 0.2, 12);
    }
    const ey = kind === "zip-hoodie" ? 44 : 58;
    const ex = kind === "zip-hoodie" ? 36 : 26;
    eyelet(s, -ex, ey, 4, hw);
    eyelet(s, ex, ey, 4, hw);
    const cordC = shade(cw.base, isLight(cw.base) ? -0.05 : 0.07);
    drawcord(s, [[-ex, ey], [-ex - 6, ey + 70], [-ex - 2, ey + 170], [-ex - 8, ey + 250]], cordC, hw, { width: 9 });
    drawcord(s, [[ex, ey], [ex + 8, ey + 80], [ex + 3, ey + 180], [ex + 10, ey + 262]], cordC, hw, { width: 9 });
  } else if (collar === "crew") {
    const neckFront: P[] = quadPts([-neckW, 2], [0, 95], [neckW, 2], 18);
    neckInterior(s, neckFront, cw);
    // rib neckband
    const outer = quadPts([-neckW - 22, 4], [0, 125], [neckW + 22, 4], 18);
    const band = polygon([...neckFront, ...outer.reverse()]);
    s.fillFabricInPath(band, fabric, cw, { rib: 2.4, seed: 81 });
    panel(s, band, { lift: 0.18, shadow: 0.3 });
    stitch(s, line(quadPts([-neckW - 26, 6], [0, 132], [neckW + 26, 6], 18)), cw.thread, { len: 2.6 });
    // V insert below neckband
    const v = polygon([[-14, 64], [14, 64], [0, 100]]);
    seam(s, v, { depth: 0.8 });
  } else if (collar === "polo") {
    const neckFront: P[] = quadPts([-neckW, 2], [0, 60], [neckW, 2], 14);
    neckInterior(s, neckFront, cw, true);
    // placket
    const pl = new Path2D();
    pl.rect(-17, 30, 34, 165);
    panel(s, pl, { lift: 0.18, shadow: 0.28 });
    stitch(s, (() => { const p = new Path2D(); p.rect(-14, 32, 28, 160); return p; })(), cw.thread, { len: 2.4 });
    seam(s, line([[0, 34], [0, 190]]), { depth: 0.7, width: 1 });
    for (const y of [62, 112, 162]) sewButton(s, 0, y, 6, hw === "horn" ? "#5A4535" : shade(cw.base, -0.2));
    // collar leaves (rib knit), lying over the shoulders
    for (const sd of [1, -1] as const) {
      const leaf = polygon([
        [sd * (neckW + 8), 0],
        [sd * 6, 34],
        [sd * 20, 112],
        ...quadPts([sd * 20, 112], [sd * (neckW + 40), 74], [sd * (neckW + 62), 22], 10).slice(1),
      ]);
      s.fillFabricInPath(leaf, fabric, cw, { rib: 1.6, seed: 83, tone: 0.02 });
      panel(s, leaf, { lift: 0.32, shadow: 0.45, dx: sd * 1.5, dy: 3 });
      stitch(s, line([[sd * 24, 104], [sd * (neckW + 52), 26]]), cw.thread, { len: 2 });
    }
    // back collar band
    const bandP = polygon([...quadPts([-neckW - 10, 2], [0, -14], [neckW + 10, 2], 12), [neckW, 16], ...quadPts([neckW, 16], [0, 2], [-neckW, 16], 12).slice(1)]);
    s.fillFabricInPath(bandP, fabric, cw, { rib: 1.6, seed: 85 });
    panel(s, bandP, { lift: 0.25, shadow: 0.3 });
  } else if (collar === "camp") {
    // inside of the back neck
    const neckFront: P[] = quadPts([-neckW, 4], [0, 50], [neckW, 4], 12);
    neckInterior(s, [[-neckW, 4], [-30, 120], [0, 168], [30, 120], [neckW, 4]], cw, true);
    // lapels + collar (open camp collar)
    for (const sd of [1, -1] as const) {
      const lapel = polygon([
        [sd * (neckW - 4), 2],
        [sd * (neckW + 70), 30],
        [sd * (neckW + 40), 86],
        [sd * 66, 70],
        [sd * 6, 172],
        [sd * 2, 172],
        [sd * 40, 110],
        [sd * (neckW - 10), 10],
      ]);
      s.fillFabricInPath(lapel, fabric, cw, { seed: 87, tone: -0.02 });
      panel(s, lapel, { lift: 0.3, shadow: 0.42, dx: sd * 2, dy: 3 });
      stitch(s, line([[sd * (neckW + 62), 34], [sd * (neckW + 36), 80], [sd * 70, 66]]), cw.thread, { len: 2 });
      // collar notch line
      seam(s, line([[sd * (neckW + 40), 86], [sd * 74, 66]]), { depth: 0.8, width: 1 });
    }
    void neckFront;
    // placket & buttons
    seam(s, line([[6, 172], [6, BL]]), { depth: 1, width: 1.2 });
    stitch(s, line([[-14, 176], [-14, BL - 4]]), cw.thread, { len: 2.4 });
    tone(s, (c) => { c.lineWidth = 4; c.stroke(line([[8, 172], [8, BL]])); }, "#000", 0.14, 2.2, "multiply");
    for (let y = 220; y < BL - 40; y += 118) sewButton(s, -4, y, 6, hw === "horn" ? "#7A6450" : shade(cw.base, -0.15));
  } else if (collar === "stand") {
    // stand collar band
    const band = polygon([[-neckW + 6, -38], [neckW - 6, -38], [neckW + 6, 4], [-neckW - 6, 4]]);
    s.fillFabricInPath(band, fabric, cw, { rib: 2.2, seed: 89 });
    panel(s, band, { lift: 0.2, shadow: 0.35 });
    stitch(s, line([[-neckW - 4, 0], [neckW + 4, 0]]), cw.thread, { len: 2.6 });
  }

  // zippers
  if (kind === "zip-hoodie") {
    zipper(s, 0, 66, zipBottom, hw, cw.base);
    zipPull(s, 0, 74, hw, shade(cw.base, -0.08));
  } else if (kind === "track-jacket") {
    zipper(s, 0, -36, zipBottom, hw, cw.base);
    zipPull(s, 0, -30, hw);
  }

  // pockets
  if (kind === "hoodie") {
    const top = BL - rib - 235;
    const bot = BL - rib - 6;
    const pocket = polygon([[-128, top], [128, top], [182, bot - 120], [182, bot], [-182, bot], [-182, bot - 120]]);
    panel(s, pocket, { lift: 0.18, shadow: 0.34 });
    stitch(s, line([[-124, top + 4], [124, top + 4]]), cw.thread, { len: 2.6 });
    for (const sd of [1, -1] as const) {
      const open = line([[sd * 128, top], [sd * 182, bot - 120]]);
      tone(s, (c) => { c.lineWidth = 6; c.translate(sd * 2, 2); c.stroke(open); }, "#000", 0.35, 2.4, "multiply");
      doubleStitch(s, line([[sd * 124, top + 2], [sd * 178, bot - 118]]), line([[sd * 118, top + 2], [sd * 172, bot - 116]]), cw.thread, { len: 2.6 });
      bartack(s, sd * 130, top + 8, 8, Math.PI / 2, cw.thread);
      bartack(s, sd * 178, bot - 112, 8, Math.PI / 2, cw.thread);
    }
  } else if (kind === "zip-hoodie") {
    for (const sd of [1, -1] as const) {
      const top = BL - rib - 225;
      const p = polygon([[sd * 12, top], [sd * 140, top], [sd * 192, BL - rib - 110], [sd * 192, BL - rib - 4], [sd * 12, BL - rib - 4]]);
      panel(s, p, { lift: 0.16, shadow: 0.3 });
      const open = line([[sd * 140, top], [sd * 192, BL - rib - 110]]);
      tone(s, (c) => { c.lineWidth = 6; c.translate(sd * 2, 2); c.stroke(open); }, "#000", 0.35, 2.4, "multiply");
      stitch(s, line([[sd * 136, top + 2], [sd * 188, BL - rib - 108]]), cw.thread, { len: 2.6 });
      stitch(s, line([[sd * 14, top + 4], [sd * 138, top + 4]]), cw.thread, { len: 2.6 });
    }
  } else if (kind === "track-jacket") {
    for (const sd of [1, -1] as const) {
      const a: P = [sd * 110, BL - rib - 210];
      const b: P = [sd * 170, BL - rib - 50];
      tone(s, (c) => { c.lineWidth = 7; c.stroke(line([a, b])); }, "#000", 0.38, 1.6, "multiply");
      seam(s, line([a, b]), { depth: 1.2, width: 1.2 });
      const mid = lerpP(a, b, 0.12);
      zipPull(s, mid[0], mid[1] - 6, hw);
    }
  }

  if (brand) {
    const col = isLight(cw.base) ? shade(cw.base, -0.25) : shade(cw.base, 0.22);
    embossText(s, "BAGDATLI", C * 0.5, kind === "track-jacket" ? 175 : 205, 8, { color: col, spacing: 1.8, weight: 600 });
  }
}

function paintTopBack(s: Surface, g: TopGeom, kind: TopKind, fabric: FabricKind, cw: Colorway) {
  const { neckW, collar, BL } = g.f;
  if (collar === "hood") {
    const hood = polygon([
      [0, 40],
      ...quadPts([0, 40], [-150, 40], [-158, -110], 12).slice(1),
      ...quadPts([-158, -110], [-150, -275], [0, -282], 12).slice(1),
      ...quadPts([0, -282], [150, -275], [158, -110], 12).slice(1),
      ...quadPts([158, -110], [150, 40], [0, 40], 12).slice(1),
    ]);
    panel(s, hood, { lift: 0.2, shadow: 0.45, dx: 0, dy: 4 });
    relief(s, (c) => { c.beginPath(); c.ellipse(0, -130, 110, 140, 0, 0, Math.PI * 2); c.fill(); }, true, 0.25, 30);
    tone(s, (c) => { c.lineWidth = 30; c.stroke(hood); }, "#000", 0.18, 16, "multiply");
    seam(s, line([[0, -280], [0, 40]]), { depth: 1 });
    doubleStitch(s, line([[4, -276], [4, 38]]), line([[-4, -276], [-4, 38]]), cw.thread, { len: 2.6 });
  } else if (collar === "crew") {
    const band = polygon([...quadPts([-neckW - 4, 2], [0, -10], [neckW + 4, 2], 12), ...quadPts([neckW + 2, 24], [0, 12], [-neckW - 2, 24], 12)]);
    s.fillFabricInPath(band, fabric, cw, { rib: 2.4, seed: 91 });
    panel(s, band, { lift: 0.15, shadow: 0.25 });
  } else if (collar === "polo" || collar === "camp") {
    const band = polygon([...quadPts([-neckW - 30, 10], [0, -14], [neckW + 30, 10], 12), [neckW + 10, 44], ...quadPts([neckW + 10, 44], [0, 30], [-neckW - 10, 44], 12).slice(1)]);
    s.fillFabricInPath(band, fabric, cw, collar === "polo" ? { rib: 1.6, seed: 93 } : { seed: 93 });
    panel(s, band, { lift: 0.3, shadow: 0.42, dy: 3 });
    if (collar === "camp") {
      seam(s, line([[-g.f.C + 10, 120], [g.f.C - 10, 120]]), { depth: 0.8 });
      stitch(s, line([[-g.f.C + 10, 126], [g.f.C - 10, 126]]), cw.thread, { len: 2.4 });
      // box pleat
      seam(s, line([[-14, 122], [-10, 230]]), { depth: 0.5 });
      seam(s, line([[14, 122], [10, 230]]), { depth: 0.5 });
    }
  } else if (collar === "stand") {
    const band = polygon([[-neckW + 6, -38], [neckW - 6, -38], [neckW + 6, 4], [-neckW - 6, 4]]);
    s.fillFabricInPath(band, fabric, cw, { rib: 2.2, seed: 95 });
    panel(s, band, { lift: 0.2, shadow: 0.35 });
  }
  void BL;
  void kind;
}

export function setTopPiece(kind: TopKind, fabric: FabricKind, cw: Colorway): Piece {
  const g = new TopGeom(FITS[kind]);
  const brand = kind === "zip-hoodie" || kind === "hoodie" || kind === "track-jacket";
  const detail =
    kind === "zip-hoodie"
      ? { x: 0, y: 90, w: 170 }
      : kind === "hoodie"
        ? { x: 0, y: 120, w: 190 }
        : kind === "track-jacket"
          ? { x: 30, y: 0, w: 180 }
          : kind === "knit-polo"
            ? { x: 0, y: 80, w: 170 }
            : kind === "camp-shirt"
              ? { x: -20, y: 140, w: 190 }
              : { x: 0, y: 60, w: 190 };
  const b = g.bounds();
  return {
    name: "top",
    outline: g.outline(),
    bounds: b,
    radius: 66,
    offset: { x: 0, y: 0, z: 26 },
    paint(side, s) {
      paintTop(side, s, g, kind, fabric, cw, brand);
    },
    detail: { ...detail, side: "front" },
    foldCrop: { side: "front", rect: { x: -g.f.C * 0.95, y: g.f.collar === "hood" ? -60 : -30, w: g.f.C * 1.9, h: g.f.C * 1.9 * 0.74 } },
  };
}
