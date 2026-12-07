// 2D geometry helpers for garment pattern construction (mm units).

export type P = [number, number];

/** Hermite interpolation through control points (xs ascending). */
export function interp(ctrl: [number, number][], x: number): number {
  if (x <= ctrl[0][0]) return ctrl[0][1];
  const n = ctrl.length;
  if (x >= ctrl[n - 1][0]) return ctrl[n - 1][1];
  let i = 0;
  while (i < n - 2 && x > ctrl[i + 1][0]) i++;
  const [x0, y0] = ctrl[i];
  const [x1, y1] = ctrl[i + 1];
  const slope = (j: number) => {
    if (j <= 0) return (ctrl[1][1] - ctrl[0][1]) / (ctrl[1][0] - ctrl[0][0]);
    if (j >= n - 1) return (ctrl[n - 1][1] - ctrl[n - 2][1]) / (ctrl[n - 1][0] - ctrl[n - 2][0]);
    const a = (ctrl[j][1] - ctrl[j - 1][1]) / (ctrl[j][0] - ctrl[j - 1][0]);
    const b = (ctrl[j + 1][1] - ctrl[j][1]) / (ctrl[j + 1][0] - ctrl[j][0]);
    return a * b <= 0 ? 0 : (a + b) / 2;
  };
  const h = x1 - x0;
  const t = (x - x0) / h;
  const m0 = slope(i) * h;
  const m1 = slope(i + 1) * h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1;
}

/** Smooth closed/open curve through points (Catmull-Rom → cubic Bézier). */
export function smooth(path: Path2D, pts: P[], opts: { move?: boolean; tension?: number } = {}) {
  const t = opts.tension ?? 0.5;
  if (opts.move !== false) path.moveTo(pts[0][0], pts[0][1]);
  else path.lineTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: P = [p1[0] + ((p2[0] - p0[0]) * t) / 3, p1[1] + ((p2[1] - p0[1]) * t) / 3];
    const c2: P = [p2[0] - ((p3[0] - p1[0]) * t) / 3, p2[1] - ((p3[1] - p1[1]) * t) / 3];
    path.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
  }
  return path;
}

/** Attach a bounding box to a path (used to limit expensive fabric fills). */
export function withBounds<T extends Path2D>(p: T, pts: P[], pad = 2): T {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  (p as T & { __b?: { x: number; y: number; w: number; h: number } }).__b = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  return p;
}

export function rectPath(x: number, y: number, w: number, h: number, r: number | number[] = 0): Path2D {
  const p = new Path2D();
  if (r) p.roundRect(x, y, w, h, r);
  else p.rect(x, y, w, h);
  return withBounds(p, [[x, y], [x + w, y + h]]);
}

export function line(pts: P[]): Path2D {
  const p = withBounds(new Path2D(), pts);
  p.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) p.lineTo(q[0], q[1]);
  return p;
}

export function curve(pts: P[]): Path2D {
  return withBounds(smooth(new Path2D(), pts), pts, 30);
}

export function polygon(pts: P[]): Path2D {
  const p = line(pts);
  p.closePath();
  return p;
}

/** Offset an open polyline by d (positive = left of travel direction). */
export function offsetPolyline(pts: P[], d: number): P[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [p[0] + (-dy / l) * d, p[1] + (dx / l) * d];
  });
}

export function sample(fn: (t: number) => P, n: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) out.push(fn(i / n));
  return out;
}

export function mirrorX(pts: P[]): P[] {
  return pts.map(([x, y]) => [-x, y]);
}

export function lerpP(a: P, b: P, t: number): P {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

export function quadPts(a: P, c: P, b: P, n = 16): P[] {
  return sample((t) => {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }, n);
}
