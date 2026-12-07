/**
 * Assembles garment pieces into a 3D outfit with PBR materials.
 */
import * as THREE from "three";
import { buildPieceGeometry } from "./mesh";
import { jeansPiece, setBottomPiece } from "./pants";
import type { Piece } from "./piece";
import { Surface, type Rect } from "./surface";
import { setTopPiece, topLength } from "./tops";
import type { Colorway, FabricKind, GarmentSpec } from "./types";

export function buildPieces(spec: GarmentSpec, cw: Colorway): Piece[] {
  if (spec.type === "jeans") return [jeansPiece(spec, cw)];
  const top = setTopPiece(spec.top.kind, spec.top.fabric, cw);
  const bottom = setBottomPiece(spec.bottom.kind, spec.bottom.fabric, cw, topLength(spec.top.kind) - 55);
  return [top, bottom];
}

const SHEEN: Record<FabricKind, number> = { denim: 0.25, fleece: 0.7, knit: 0.85, cotton: 0.35, tricot: 0.45 };

export function pieceFabric(spec: GarmentSpec, piece: Piece): FabricKind {
  if (spec.type === "jeans") return "denim";
  return piece.name === "top" ? spec.top.fabric : spec.bottom.fabric;
}

export interface PieceMaps {
  front: Surface;
  back: Surface;
  frontNormal: HTMLCanvasElement;
  backNormal: HTMLCanvasElement;
}

export function paintPiece(piece: Piece, ppm: number, crop?: { side: "front" | "back"; rect: Rect; ppm: number }): PieceMaps {
  const make = (side: "front" | "back") => {
    const useCrop = crop && crop.side === side;
    const s = new Surface(useCrop ? crop.rect : piece.bounds, useCrop ? crop.ppm : ppm);
    piece.paint(side, s);
    return s;
  };
  const front = make("front");
  const back = make("back");
  return { front, back, frontNormal: front.normalMap(), backNormal: back.normalMap() };
}

function canvasTex(c: HTMLCanvasElement, srgb: boolean, piece: Piece, region: Rect, mime = "image/jpeg") {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.userData.mimeType = mime;
  const b = piece.bounds;
  if (region.x !== b.x || region.w !== b.w || region.y !== b.y || region.h !== b.h) {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(b.w / region.w, b.h / region.h);
    t.offset.set((b.x - region.x) / region.w, 1 - (b.y - region.y + b.h) / region.h);
    t.needsUpdate = true;
  }
  return t;
}

export function materialFor(piece: Piece, s: Surface, normal: HTMLCanvasElement, fabric: FabricKind, cw: Colorway) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: canvasTex(s.albedo, true, piece, s.region),
    normalMap: canvasTex(normal, false, piece, s.region),
    roughnessMap: canvasTex(s.mr, false, piece, s.region),
    metalnessMap: null,
    roughness: 1,
    metalness: 1,
    sheen: SHEEN[fabric],
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(cw.secondary).lerp(new THREE.Color("#ffffff"), 0.4),
    normalScale: new THREE.Vector2(1, 1),
  });
  mat.metalnessMap = mat.roughnessMap;
  mat.name = `${piece.name}`;
  return mat;
}

export interface Outfit {
  group: THREE.Group;
  pieces: Piece[];
  meshes: THREE.Mesh[];
  maps: PieceMaps[];
  /** Bounding box in world units (mm). */
  box: THREE.Box3;
}

export function buildOutfit(
  spec: GarmentSpec,
  cw: Colorway,
  o: { ppm?: number; step?: number; crop?: { piece: string; side: "front" | "back"; rect: Rect; ppm: number } } = {},
): Outfit {
  const pieces = buildPieces(spec, cw);
  const group = new THREE.Group();
  const meshes: THREE.Mesh[] = [];
  const maps: PieceMaps[] = [];
  for (const piece of pieces) {
    const crop = o.crop && o.crop.piece === piece.name ? o.crop : undefined;
    const m = paintPiece(piece, o.ppm ?? 3, crop);
    maps.push(m);
    const fabric = pieceFabric(spec, piece);
    const geo = buildPieceGeometry(piece, { step: o.step ?? 4 });
    const mesh = new THREE.Mesh(geo, [
      materialFor(piece, m.front, m.frontNormal, fabric, cw),
      materialFor(piece, m.back, m.backNormal, fabric, cw),
    ]);
    mesh.name = piece.name;
    mesh.position.set(piece.offset.x, -piece.offset.y, piece.offset.z);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    group.add(mesh);
    meshes.push(mesh);
  }
  const box = new THREE.Box3().setFromObject(group);
  // centre the outfit on the origin
  const c = box.getCenter(new THREE.Vector3());
  group.children.forEach((ch) => ch.position.sub(new THREE.Vector3(c.x, c.y, 0)));
  box.setFromObject(group);
  return { group, pieces, meshes, maps, box };
}
