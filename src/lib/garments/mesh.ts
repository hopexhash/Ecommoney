/**
 * Builds a closed, watertight 3D garment mesh from a 2D pattern silhouette.
 *
 * A signed distance field of the silhouette drives an "inflation" profile:
 * narrow regions (legs, sleeves) become tube-like, wide regions (torso) get a
 * soft flat-topped volume — the shape of a garment on an invisible form.
 * Boundary vertices are snapped exactly onto the silhouette so edges are crisp
 * without alpha cut-outs (important for clean GLB export).
 */
import * as THREE from "three";
import type { Piece } from "./piece";

const INF = 1e20;

function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

/** Squared euclidean distance transform; target pixels have value 0. */
function edt(target: Uint8Array, w: number, h: number): Float64Array {
  const out = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = target[i] ? 0 : INF;
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = out[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) out[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = out[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) out[y * w + x] = d[x];
  }
  return out;
}

export class SDF {
  w: number;
  h: number;
  data: Float32Array; // signed distance in mm, negative inside
  constructor(public piece: Piece, public res = 1.5) {
    const b = piece.bounds;
    this.w = Math.ceil(b.w / res);
    this.h = Math.ceil(b.h / res);
    const c = document.createElement("canvas");
    c.width = this.w;
    c.height = this.h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.setTransform(1 / res, 0, 0, 1 / res, -b.x / res, -b.y / res);
    ctx.fillStyle = "#fff";
    ctx.fill(piece.outline);
    const img = ctx.getImageData(0, 0, this.w, this.h).data;
    const inside = new Uint8Array(this.w * this.h);
    const outside = new Uint8Array(this.w * this.h);
    for (let i = 0; i < this.w * this.h; i++) {
      const on = img[i * 4] > 127;
      inside[i] = on ? 1 : 0;
      outside[i] = on ? 0 : 1;
    }
    const dIn = edt(outside, this.w, this.h); // distance from inside px to nearest outside
    const dOut = edt(inside, this.w, this.h);
    this.data = new Float32Array(this.w * this.h);
    for (let i = 0; i < this.w * this.h; i++) {
      this.data[i] = inside[i] ? -(Math.sqrt(dIn[i]) - 0.5) * res : (Math.sqrt(dOut[i]) - 0.5) * res;
    }
  }
  /** Signed distance at a point (mm). */
  at(x: number, y: number) {
    const b = this.piece.bounds;
    let fx = (x - b.x) / this.res - 0.5;
    let fy = (y - b.y) / this.res - 0.5;
    fx = Math.max(0, Math.min(this.w - 1.001, fx));
    fy = Math.max(0, Math.min(this.h - 1.001, fy));
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const i = y0 * this.w + x0;
    const d = this.data;
    return (
      d[i] * (1 - tx) * (1 - ty) + d[i + 1] * tx * (1 - ty) + d[i + this.w] * (1 - tx) * ty + d[i + this.w + 1] * tx * ty
    );
  }
  grad(x: number, y: number): [number, number] {
    const e = this.res;
    const gx = this.at(x + e, y) - this.at(x - e, y);
    const gy = this.at(x, y + e) - this.at(x, y - e);
    const l = Math.hypot(gx, gy) || 1;
    return [gx / l, gy / l];
  }
}

export interface PieceGeometryOptions {
  step?: number; // grid spacing (mm)
}

/**
 * Geometry is created in millimetres with three.js axes (x right, y up, z toward
 * the viewer). Group 0 = front sheet (front texture), group 1 = back sheet.
 */
export function buildPieceGeometry(piece: Piece, opts: PieceGeometryOptions = {}): THREE.BufferGeometry {
  const step = opts.step ?? 4;
  const sdf = new SDF(piece, Math.min(1.5, step / 2));
  const b = piece.bounds;
  const nx = Math.ceil(b.w / step) + 1;
  const ny = Math.ceil(b.h / step) + 1;
  const R = piece.radius;

  // grid samples
  const sd = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) sd[j * nx + i] = sdf.at(b.x + i * step, b.y + j * step);

  const used = new Int32Array(nx * ny).fill(-1);
  const cells: number[] = [];
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      if (sd[a] < 0 || sd[a + 1] < 0 || sd[a + nx] < 0 || sd[a + nx + 1] < 0) cells.push(a);
    }
  }
  const verts: number[] = [];
  const uvs: number[] = [];
  const pos2: [number, number][] = [];
  const vid = (k: number) => {
    if (used[k] >= 0) return used[k];
    let x = b.x + (k % nx) * step;
    let y = b.y + Math.floor(k / nx) * step;
    // snap outside vertices onto the silhouette
    for (let it = 0; it < 3; it++) {
      const d = sdf.at(x, y);
      if (d <= 0) break;
      const [gx, gy] = sdf.grad(x, y);
      x -= gx * d;
      y -= gy * d;
    }
    const d = Math.max(0, -sdf.at(x, y));
    const t = Math.min(1, d / R);
    let zz = R * 0.8 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))) + Math.min(d, 180) * 0.06;
    if (piece.zScale) zz *= piece.zScale(x, y);
    const idx = pos2.length;
    pos2.push([x, y]);
    verts.push(x, -y, zz);
    uvs.push((x - b.x) / b.w, 1 - (y - b.y) / b.h);
    used[k] = idx;
    return idx;
  };
  const tris: number[] = [];
  for (const a of cells) {
    const i0 = vid(a);
    const i1 = vid(a + 1);
    const i2 = vid(a + nx);
    const i3 = vid(a + nx + 1);
    // front faces: counter-clockwise when viewed from +z (y is flipped)
    tris.push(i0, i2, i1, i1, i2, i3);
  }
  const n = pos2.length;
  // Laplacian smoothing of depth to remove terracing from boundary snapping
  {
    const nb: number[][] = Array.from({ length: n }, () => []);
    for (let t = 0; t < tris.length; t += 3) {
      const a = tris[t], c = tris[t + 1], d = tris[t + 2];
      nb[a].push(c, d);
      nb[c].push(a, d);
      nb[d].push(a, c);
    }
    const z = new Float32Array(n);
    for (let i = 0; i < n; i++) z[i] = verts[i * 3 + 2];
    const fixed = new Uint8Array(n);
    for (let i = 0; i < n; i++) fixed[i] = sdf.at(pos2[i][0], pos2[i][1]) > -0.6 ? 1 : 0;
    for (let it = 0; it < 4; it++) {
      const nz = new Float32Array(z);
      for (let i = 0; i < n; i++) {
        if (fixed[i] || !nb[i].length) continue;
        let sum = 0;
        for (const j of nb[i]) sum += z[j];
        nz[i] = z[i] * 0.5 + (sum / nb[i].length) * 0.5;
      }
      z.set(nz);
    }
    for (let i = 0; i < n; i++) verts[i * 3 + 2] = fixed[i] ? 0 : z[i];
  }
  const position = new Float32Array(n * 6);
  const uv = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    position[i * 3] = verts[i * 3];
    position[i * 3 + 1] = verts[i * 3 + 1];
    position[i * 3 + 2] = verts[i * 3 + 2];
    uv[i * 2] = uvs[i * 2];
    uv[i * 2 + 1] = uvs[i * 2 + 1];
    const j = n + i;
    position[j * 3] = verts[i * 3];
    position[j * 3 + 1] = verts[i * 3 + 1];
    position[j * 3 + 2] = -verts[i * 3 + 2];
    uv[j * 2] = 1 - uvs[i * 2];
    uv[j * 2 + 1] = uvs[i * 2 + 1];
  }
  // drop degenerate triangles created by snapping
  const index: number[] = [];
  const back: number[] = [];
  for (let t = 0; t < tris.length; t += 3) {
    const [a, c, d] = [tris[t], tris[t + 1], tris[t + 2]];
    if (a === c || c === d || a === d) continue;
    const ax = pos2[a][0], ay = pos2[a][1];
    const area = (pos2[c][0] - ax) * (pos2[d][1] - ay) - (pos2[d][0] - ax) * (pos2[c][1] - ay);
    if (Math.abs(area) < 1e-3) continue;
    index.push(a, c, d);
    back.push(n + a, n + d, n + c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex([...index, ...back]);
  geo.addGroup(0, index.length, 0);
  geo.addGroup(index.length, back.length, 1);
  geo.computeVertexNormals();
  return geo;
}
