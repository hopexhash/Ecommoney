/**
 * Construction drawing primitives (seams, stitches, hardware, trims) painted
 * consistently into all PBR layers of a Surface. Units are millimetres.
 */
import { rgba, shade } from "./noise";
import type { Colorway } from "./types";
import type { Surface } from "./surface";

const px = (s: Surface, mm: number) => Math.max(0, mm * s.ppm);

function withBlur(ctx: CanvasRenderingContext2D, s: Surface, mm: number, fn: () => void) {
  ctx.save();
  if (mm > 0) ctx.filter = `blur(${px(s, mm).toFixed(2)}px)`;
  fn();
  ctx.restore();
}

/** Topstitch: visible thread dashes sunk into a slight groove. */
export function stitch(
  s: Surface,
  path: Path2D,
  thread: string,
  o: { len?: number; gap?: number; width?: number; offset?: number } = {},
) {
  const len = o.len ?? 2.6;
  const gap = o.gap ?? 1.0;
  const w = o.width ?? 0.62;
  // needle-hole shadow line
  withBlur(s.a, s, 0.35, () => {
    s.a.strokeStyle = "rgba(0,0,0,0.22)";
    s.a.lineWidth = w * 1.6;
    s.a.stroke(path);
  });
  withBlur(s.h, s, 0.4, () => {
    s.h.strokeStyle = "rgba(0,0,0,0.45)";
    s.h.lineWidth = w * 1.8;
    s.h.stroke(path);
  });
  for (const [ctx, style] of [
    [s.a, thread],
    [s.h, "rgba(255,255,255,0.85)"],
  ] as const) {
    ctx.save();
    ctx.setLineDash([len, gap]);
    ctx.lineDashOffset = o.offset ?? 0;
    ctx.lineCap = "round";
    ctx.strokeStyle = style;
    ctx.lineWidth = w;
    ctx.stroke(path);
    ctx.restore();
  }
  // subtle highlight on the thread
  s.a.save();
  s.a.setLineDash([len * 0.5, gap + len * 0.5]);
  s.a.lineDashOffset = (o.offset ?? 0) - len * 0.15;
  s.a.lineCap = "round";
  s.a.strokeStyle = "rgba(255,255,255,0.18)";
  s.a.lineWidth = w * 0.4;
  s.a.stroke(path);
  s.a.restore();
}

/** Two parallel stitch rows offset from a guide path. */
export function doubleStitch(s: Surface, a: Path2D, b: Path2D, thread: string, o: Parameters<typeof stitch>[3] = {}) {
  stitch(s, a, thread, o);
  stitch(s, b, thread, { ...o, offset: (o.offset ?? 0) + 1.1 });
}

/** A sewn seam: fabric folds into a groove with shading on both sides. */
export function seam(s: Surface, path: Path2D, o: { depth?: number; width?: number } = {}) {
  const depth = o.depth ?? 0.5;
  const w = o.width ?? 1.6;
  withBlur(s.h, s, w * 0.6, () => {
    s.h.strokeStyle = `rgba(0,0,0,${0.6 * depth})`;
    s.h.lineWidth = w * 1.6;
    s.h.stroke(path);
  });
  withBlur(s.a, s, w * 0.8, () => {
    s.a.strokeStyle = `rgba(0,0,0,${0.22 * depth})`;
    s.a.lineWidth = w * 1.8;
    s.a.stroke(path);
  });
}

/** Lift a panel (pocket, yoke, placket) slightly and drop a soft shadow along its edge. */
export function panel(s: Surface, path: Path2D, o: { lift?: number; shadow?: number; dx?: number; dy?: number } = {}) {
  const lift = o.lift ?? 0.18;
  const sh = o.shadow ?? 0.22;
  // shadow outside the panel edge
  withBlur(s.a, s, 1.6, () => {
    s.a.translate(o.dx ?? 0.6, o.dy ?? 1.2);
    s.a.strokeStyle = `rgba(0,0,0,${sh})`;
    s.a.lineWidth = 2.2;
    s.a.stroke(path);
  });
  withBlur(s.h, s, 1.2, () => {
    s.h.fillStyle = `rgba(255,255,255,${lift})`;
    s.h.fill(path);
  });
  withBlur(s.h, s, 0.6, () => {
    s.h.strokeStyle = "rgba(0,0,0,0.35)";
    s.h.lineWidth = 1.2;
    s.h.stroke(path);
  });
}

/** Low-frequency tonal overlay: lighten (wash / fade) or darken (shadow). */
export function tone(
  s: Surface,
  draw: (ctx: CanvasRenderingContext2D) => void,
  color: string,
  alpha: number,
  blurMm: number,
  mode: GlobalCompositeOperation = "source-over",
) {
  withBlur(s.a, s, blurMm, () => {
    s.a.globalCompositeOperation = mode;
    s.a.globalAlpha = alpha;
    s.a.fillStyle = color;
    s.a.strokeStyle = color;
    draw(s.a);
  });
}

/** Fold / drape relief in the height map only (soft ridges & valleys). */
export function relief(s: Surface, draw: (ctx: CanvasRenderingContext2D) => void, up: boolean, alpha: number, blurMm: number) {
  withBlur(s.h, s, blurMm, () => {
    s.h.globalAlpha = alpha;
    s.h.fillStyle = up ? "#fff" : "#000";
    s.h.strokeStyle = up ? "#fff" : "#000";
    draw(s.h);
  });
}

// ─────────────────────────── hardware ───────────────────────────

export const HARDWARE: Record<Colorway["hardware"], { base: string; hi: string; lo: string; metal: boolean; rough: number }> = {
  brass: { base: "#A88752", hi: "#E9D3A0", lo: "#5E4826", metal: true, rough: 0.38 },
  gunmetal: { base: "#56575B", hi: "#B4B6BA", lo: "#26272A", metal: true, rough: 0.34 },
  silver: { base: "#A3A5A8", hi: "#F1F1F1", lo: "#5E6064", metal: true, rough: 0.3 },
  horn: { base: "#4E3B2D", hi: "#8B6F57", lo: "#24190F", metal: false, rough: 0.35 },
};

function metalFill(s: Surface, path: Path2D, hw: Colorway["hardware"]) {
  const H = HARDWARE[hw];
  s.m.save();
  s.m.fillStyle = `rgb(255,${Math.round(H.rough * 255)},${H.metal ? 255 : 0})`;
  s.m.fill(path);
  s.m.restore();
}

/** Copper/brass rivet or burr. */
export function rivet(s: Surface, x: number, y: number, r: number, hw: Colorway["hardware"]) {
  const H = HARDWARE[hw];
  const p = new Path2D();
  p.arc(x, y, r, 0, Math.PI * 2);
  // shadow
  withBlur(s.a, s, r * 0.35, () => {
    s.a.fillStyle = "rgba(0,0,0,0.35)";
    s.a.beginPath();
    s.a.arc(x + r * 0.15, y + r * 0.3, r * 1.08, 0, Math.PI * 2);
    s.a.fill();
  });
  const g = s.a.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, H.hi);
  g.addColorStop(0.45, H.base);
  g.addColorStop(1, H.lo);
  s.a.fillStyle = g;
  s.a.fill(p);
  s.a.strokeStyle = rgba(H.lo, 0.8);
  s.a.lineWidth = r * 0.12;
  s.a.stroke(p);
  const gh = s.h.createRadialGradient(x, y, 0, x, y, r);
  gh.addColorStop(0, "#fff");
  gh.addColorStop(0.7, "#ddd");
  gh.addColorStop(1, "#777");
  s.h.fillStyle = gh;
  s.h.fill(p);
  metalFill(s, p, hw);
}

/** Shank button with engraved ring and optional micro wordmark. */
export function button(s: Surface, x: number, y: number, r: number, hw: Colorway["hardware"], text?: string) {
  const H = HARDWARE[hw];
  const p = new Path2D();
  p.arc(x, y, r, 0, Math.PI * 2);
  withBlur(s.a, s, r * 0.25, () => {
    s.a.fillStyle = "rgba(0,0,0,0.4)";
    s.a.beginPath();
    s.a.arc(x + r * 0.12, y + r * 0.22, r * 1.05, 0, Math.PI * 2);
    s.a.fill();
  });
  const g = s.a.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, H.hi);
  g.addColorStop(0.5, H.base);
  g.addColorStop(1, H.lo);
  s.a.fillStyle = g;
  s.a.fill(p);
  // engraved ring
  s.a.strokeStyle = rgba(H.lo, 0.75);
  s.a.lineWidth = r * 0.07;
  s.a.beginPath();
  s.a.arc(x, y, r * 0.78, 0, Math.PI * 2);
  s.a.stroke();
  s.a.strokeStyle = rgba(H.hi, 0.35);
  s.a.beginPath();
  s.a.arc(x, y + r * 0.05, r * 0.72, Math.PI * 0.1, Math.PI * 0.9);
  s.a.stroke();
  const gh = s.h.createRadialGradient(x, y, 0, x, y, r);
  gh.addColorStop(0, "#f4f4f4");
  gh.addColorStop(0.75, "#e0e0e0");
  gh.addColorStop(1, "#808080");
  s.h.fillStyle = gh;
  s.h.fill(p);
  s.h.strokeStyle = "#999";
  s.h.lineWidth = r * 0.07;
  s.h.beginPath();
  s.h.arc(x, y, r * 0.78, 0, Math.PI * 2);
  s.h.stroke();
  if (text) {
    for (const [ctx, col] of [
      [s.a, rgba(H.lo, 0.8)],
      [s.h, "#a8a8a8"],
    ] as const) {
      ctx.save();
      ctx.fillStyle = col;
      ctx.font = `600 ${r * 0.42}px "BrandSerif", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + r * 0.02);
      ctx.restore();
    }
  }
  metalFill(s, p, hw);
}

/** Small sew-through shirt / polo button (horn or tonal). */
export function sewButton(s: Surface, x: number, y: number, r: number, color: string) {
  const p = new Path2D();
  p.arc(x, y, r, 0, Math.PI * 2);
  withBlur(s.a, s, r * 0.3, () => {
    s.a.fillStyle = "rgba(0,0,0,0.35)";
    s.a.beginPath();
    s.a.arc(x + r * 0.1, y + r * 0.25, r, 0, Math.PI * 2);
    s.a.fill();
  });
  const g = s.a.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, shade(color, 0.25));
  g.addColorStop(0.7, color);
  g.addColorStop(1, shade(color, -0.35));
  s.a.fillStyle = g;
  s.a.fill(p);
  s.a.strokeStyle = shade(color, -0.3);
  s.a.lineWidth = r * 0.12;
  s.a.beginPath();
  s.a.arc(x, y, r * 0.7, 0, Math.PI * 2);
  s.a.stroke();
  s.a.fillStyle = shade(color, -0.5);
  for (const [dx, dy] of [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25],
  ])
    s.a.fillRect(x + dx * r - r * 0.08, y + dy * r - r * 0.08, r * 0.16, r * 0.16);
  s.h.fillStyle = "#e6e6e6";
  s.h.fill(p);
  s.h.strokeStyle = "#aaa";
  s.h.lineWidth = r * 0.12;
  s.h.beginPath();
  s.h.arc(x, y, r * 0.7, 0, Math.PI * 2);
  s.h.stroke();
  s.m.save();
  s.m.fillStyle = "rgb(255,90,0)";
  s.m.fill(p);
  s.m.restore();
}

/** Vertical metal zipper with teeth, from y0 to y1 at x. */
export function zipper(s: Surface, x: number, y0: number, y1: number, hw: Colorway["hardware"], tapeColor: string) {
  const H = HARDWARE[hw];
  // tape
  const tape = new Path2D();
  tape.rect(x - 7, y0, 14, y1 - y0);
  withBlur(s.a, s, 0.8, () => {
    s.a.fillStyle = shade(tapeColor, -0.12);
    s.a.fill(tape);
  });
  // teeth
  const pitch = 3.0;
  for (let y = y0 + 2; y < y1 - 1; y += pitch) {
    for (const side of [-1, 1]) {
      const ty = y + (side > 0 ? pitch / 2 : 0);
      const tooth = new Path2D();
      tooth.rect(side > 0 ? x - 0.4 : x - 3.4, ty, 3.8, pitch * 0.62);
      const g = s.a.createLinearGradient(x - 3.5, ty, x + 3.5, ty);
      g.addColorStop(0, H.lo);
      g.addColorStop(0.5, H.hi);
      g.addColorStop(1, H.base);
      s.a.fillStyle = g;
      s.a.fill(tooth);
      s.h.fillStyle = "#e8e8e8";
      s.h.fill(tooth);
      metalFill(s, tooth, hw);
    }
  }
  // tape edges recessed
  for (const dx of [-7.2, 7.2]) {
    const e = new Path2D();
    e.moveTo(x + dx, y0);
    e.lineTo(x + dx, y1);
    seam(s, e, { depth: 0.8, width: 1.4 });
  }
}

/** Zipper slider + pull tab at (x, y). */
export function zipPull(s: Surface, x: number, y: number, hw: Colorway["hardware"], tabColor?: string) {
  const H = HARDWARE[hw];
  const slider = new Path2D();
  slider.roundRect(x - 5.5, y - 4, 11, 16, 3);
  const pull = new Path2D();
  if (tabColor) {
    pull.roundRect(x - 3.6, y + 10, 7.2, 34, 3.2);
  } else {
    pull.roundRect(x - 3.2, y + 9, 6.4, 26, 2.6);
  }
  withBlur(s.a, s, 1.5, () => {
    s.a.translate(1.2, 2.5);
    s.a.fillStyle = "rgba(0,0,0,0.38)";
    s.a.fill(slider);
    s.a.fill(pull);
  });
  const g = s.a.createLinearGradient(x - 6, y, x + 6, y + 10);
  g.addColorStop(0, H.hi);
  g.addColorStop(0.5, H.base);
  g.addColorStop(1, H.lo);
  s.a.fillStyle = g;
  s.a.fill(slider);
  if (tabColor) {
    const gt = s.a.createLinearGradient(x - 4, 0, x + 4, 0);
    gt.addColorStop(0, shade(tabColor, -0.25));
    gt.addColorStop(0.5, shade(tabColor, 0.08));
    gt.addColorStop(1, shade(tabColor, -0.3));
    s.a.fillStyle = gt;
  } else s.a.fillStyle = g;
  s.a.fill(pull);
  s.h.fillStyle = "#f0f0f0";
  s.h.fill(slider);
  s.h.fillStyle = "#dcdcdc";
  s.h.fill(pull);
  metalFill(s, slider, hw);
  if (!tabColor) metalFill(s, pull, hw);
  else {
    s.m.save();
    s.m.fillStyle = "rgb(255,170,0)";
    s.m.fill(pull);
    s.m.restore();
  }
}

/** Flat drawcord hanging from an eyelet, ending in a metal aglet. */
export function drawcord(
  s: Surface,
  pts: [number, number][],
  color: string,
  hw: Colorway["hardware"],
  o: { width?: number; aglet?: number } = {},
) {
  const w = o.width ?? 8;
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    p.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  p.lineTo(last[0], last[1]);
  withBlur(s.a, s, 2.4, () => {
    s.a.translate(1.8, 3.2);
    s.a.strokeStyle = "rgba(0,0,0,0.33)";
    s.a.lineWidth = w;
    s.a.lineCap = "round";
    s.a.stroke(p);
  });
  s.a.save();
  s.a.lineCap = "round";
  s.a.strokeStyle = shade(color, -0.18);
  s.a.lineWidth = w;
  s.a.stroke(p);
  s.a.strokeStyle = shade(color, 0.08);
  s.a.lineWidth = w * 0.55;
  s.a.stroke(p);
  s.a.setLineDash([1.2, 1.4]);
  s.a.strokeStyle = rgba(shade(color, -0.4), 0.5);
  s.a.lineWidth = w * 0.9;
  s.a.stroke(p);
  s.a.restore();
  s.h.save();
  s.h.lineCap = "round";
  s.h.strokeStyle = "#cfcfcf";
  s.h.lineWidth = w;
  s.h.stroke(p);
  s.h.strokeStyle = "#f2f2f2";
  s.h.lineWidth = w * 0.5;
  s.h.stroke(p);
  s.h.restore();
  // aglet
  const al = o.aglet ?? 18;
  const prev = pts[pts.length - 2];
  const ang = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
  s.a.save();
  s.a.translate(last[0], last[1]);
  s.a.rotate(ang);
  const H = HARDWARE[hw === "horn" ? "brass" : hw];
  const ag = new Path2D();
  ag.roundRect(-2, -w * 0.38, al, w * 0.76, w * 0.3);
  const g = s.a.createLinearGradient(0, -w * 0.4, 0, w * 0.4);
  g.addColorStop(0, H.hi);
  g.addColorStop(0.5, H.base);
  g.addColorStop(1, H.lo);
  s.a.fillStyle = g;
  s.a.fill(ag);
  s.a.restore();
  for (const ctx of [s.h, s.m]) {
    ctx.save();
    ctx.translate(last[0], last[1]);
    ctx.rotate(ang);
    ctx.fillStyle = ctx === s.h ? "#f0f0f0" : `rgb(255,${Math.round(H.rough * 255)},255)`;
    ctx.fill(ag);
    ctx.restore();
  }
}

/** Metal eyelet / grommet. */
export function eyelet(s: Surface, x: number, y: number, r: number, hw: Colorway["hardware"]) {
  const H = HARDWARE[hw === "horn" ? "brass" : hw];
  const outer = new Path2D();
  outer.arc(x, y, r, 0, Math.PI * 2);
  const g = s.a.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, H.hi);
  g.addColorStop(0.6, H.base);
  g.addColorStop(1, H.lo);
  s.a.fillStyle = g;
  s.a.fill(outer);
  s.a.fillStyle = "rgba(10,8,6,0.85)";
  s.a.beginPath();
  s.a.arc(x, y, r * 0.55, 0, Math.PI * 2);
  s.a.fill();
  s.h.fillStyle = "#eee";
  s.h.fill(outer);
  s.h.fillStyle = "#555";
  s.h.beginPath();
  s.h.arc(x, y, r * 0.55, 0, Math.PI * 2);
  s.h.fill();
  metalFill(s, outer, hw === "horn" ? "brass" : hw);
}

/** Bartack: dense zig-zag reinforcement. */
export function bartack(s: Surface, x: number, y: number, len: number, angle: number, thread: string) {
  for (const [ctx, col] of [
    [s.a, thread],
    [s.h, "#f4f4f4"],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const t = -len / 2 + (len * i) / 12;
      ctx.lineTo(t, i % 2 ? -1.3 : 1.3);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/** Tonal embroidered or debossed text (used for the small BAGDATLI wordmarks). */
export function embossText(
  s: Surface,
  text: string,
  x: number,
  y: number,
  size: number,
  o: { color?: string; deboss?: boolean; spacing?: number; weight?: number; font?: string } = {},
) {
  const font = `${o.weight ?? 500} ${size}px ${o.font ?? '"BrandSerif", Georgia, serif'}`;
  const spacing = o.spacing ?? size * 0.32;
  const draw = (ctx: CanvasRenderingContext2D, style: string, dx = 0, dy = 0) => {
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = style;
    ctx.textBaseline = "middle";
    // manual letter spacing for consistent results across canvas implementations
    const widths = [...text].map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
    let cx = x - total / 2;
    [...text].forEach((ch, i) => {
      ctx.fillText(ch, cx + dx, y + dy);
      cx += widths[i] + spacing;
    });
    ctx.restore();
  };
  if (o.deboss) {
    draw(s.a, "rgba(255,255,255,0.10)", 0.25, 0.35);
    draw(s.a, o.color ?? "rgba(0,0,0,0.32)");
    draw(s.h, "rgba(0,0,0,0.55)");
  } else {
    draw(s.a, "rgba(0,0,0,0.25)", 0.3, 0.45);
    draw(s.a, o.color ?? "#ffffff");
    draw(s.h, "rgba(255,255,255,0.7)");
  }
}

/** Woven brand label (e.g. inside back neck). */
export function wovenLabel(s: Surface, x: number, y: number, w: number, h: number, ground = "#EFE9DD", ink = "#29231F") {
  const p = new Path2D();
  p.rect(x - w / 2, y - h / 2, w, h);
  withBlur(s.a, s, 0.8, () => {
    s.a.fillStyle = "rgba(0,0,0,0.3)";
    s.a.translate(0.4, 0.8);
    s.a.fill(p);
  });
  s.a.fillStyle = ground;
  s.a.fill(p);
  // woven texture
  s.a.save();
  s.a.clip(p);
  s.a.strokeStyle = "rgba(0,0,0,0.05)";
  s.a.lineWidth = 0.18;
  for (let i = x - w / 2; i < x + w / 2; i += 0.45) {
    s.a.beginPath();
    s.a.moveTo(i, y - h / 2);
    s.a.lineTo(i, y + h / 2);
    s.a.stroke();
  }
  s.a.restore();
  embossText(s, "BAGDATLI", x, y + h * 0.04, h * 0.34, { color: ink, spacing: h * 0.1 });
  s.h.fillStyle = "rgba(255,255,255,0.25)";
  s.h.fill(p);
}
