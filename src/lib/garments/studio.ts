/**
 * BAGDATLI 3D studio — browser entry used by `scripts/garments/render.mjs`.
 *
 * Renders product photography (front, 3/4, back, detail, still-life) and
 * exports GLB models + viewer textures from the procedural garments.
 * Not part of the storefront bundle.
 */
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildOutfit, paintPiece, buildPieces, type Outfit } from "./outfit";
import { fbm, hash2 } from "./noise";
import { Surface } from "./surface";
import type { Colorway, GarmentSpec, ShotKind } from "./types";

let renderer: THREE.WebGLRenderer | null = null;
let pmrem: THREE.PMREMGenerator | null = null;
let envTex: THREE.Texture | null = null;

function getRenderer(w: number, h: number) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    document.body.appendChild(renderer.domElement);
    pmrem = new THREE.PMREMGenerator(renderer);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  }
  renderer.setSize(w, h, false);
  return renderer;
}

async function loadFont(dataUrl?: string) {
  if (!dataUrl) return;
  if ([...document.fonts].some((f) => f.family === "BrandSerif")) return;
  const face = new FontFace("BrandSerif", `url(${dataUrl})`);
  await face.load();
  document.fonts.add(face);
}

function backdropTexture(top: string, bottom: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const r = ctx.createRadialGradient(256, 220, 40, 256, 256, 380);
  r.addColorStop(0, "rgba(255,255,255,0.22)");
  r.addColorStop(1, "rgba(0,0,0,0.10)");
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, 512, 512);
  // fine paper grain to avoid banding
  const img = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (hash2(i, 7) - 0.5) * 3;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function studioScene(bg = { top: "#F1EEE8", bottom: "#E6E1D8" }) {
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.4;
  scene.background = new THREE.Color(bg.bottom);
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(9000, 9000),
    new THREE.MeshStandardMaterial({ map: backdropTexture(bg.top, bg.bottom), roughness: 1, metalness: 0, envMapIntensity: 0.6 }),
  );
  backdrop.position.z = -520;
  scene.add(backdrop);
  // separate shadow catcher so the drop shadow stays soft and light
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ opacity: 0.16 }));
  catcher.position.z = -518;
  catcher.receiveShadow = true;
  scene.add(catcher);

  const key = new THREE.DirectionalLight("#FFF6EA", 2.9);
  key.position.set(-700, 1100, 2200);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera as THREE.OrthographicCamera;
  sc.left = -1400;
  sc.right = 1400;
  sc.top = 1400;
  sc.bottom = -1400;
  sc.near = 100;
  sc.far = 6000;
  key.shadow.radius = 34;
  key.shadow.blurSamples = 25;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#EEF1F6", 0.7);
  fill.position.set(1400, 300, 1500);
  scene.add(fill);
  const rim = new THREE.DirectionalLight("#FFFFFF", 0.9);
  rim.position.set(400, 1200, -1500);
  scene.add(rim);
  const hemi = new THREE.HemisphereLight("#FFFFFF", "#D9D2C6", 0.35);
  scene.add(hemi);
  return { scene, key, fill, rim, backdrop };
}

function frame(camera: THREE.PerspectiveCamera, box: THREE.Box3, aspect: number, margin = 1.14) {
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const hNeeded = Math.max(size.y, size.x / aspect) * margin;
  const dist = hNeeded / 2 / Math.tan(fov / 2) + size.z;
  camera.position.set(center.x, center.y, dist);
  camera.lookAt(center.x, center.y, 0);
  camera.near = 10;
  camera.far = dist * 4;
  camera.updateProjectionMatrix();
}

export interface ShotRequest {
  spec: GarmentSpec;
  colorway: Colorway;
  shot: ShotKind;
  width?: number;
  height?: number;
  ppm?: number;
  font?: string;
}

function disposeOutfit(o: Outfit) {
  o.group.traverse((m) => {
    if (m instanceof THREE.Mesh) {
      m.geometry.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        for (const k of ["map", "normalMap", "roughnessMap"] as const) (mat as THREE.MeshPhysicalMaterial)[k]?.dispose();
        mat.dispose();
      }
    }
  });
}

export async function renderShot(req: ShotRequest): Promise<string> {
  await loadFont(req.font);
  const W = req.width ?? 1600;
  const H = req.height ?? 2000;
  const r = getRenderer(W, H);
  if (req.shot === "still-life") return renderStillLife(req, W, H);

  const isDetail = req.shot === "detail";
  let crop: NonNullable<Parameters<typeof buildOutfit>[2]>["crop"];
  let focus: { x: number; y: number; w: number; piece: string } | null = null;
  if (isDetail) {
    const pieces = buildPieces(req.spec, req.colorway);
    const p = pieces.find((pc) => pc.name !== "bottom") ?? pieces[0];
    const d = p.detail;
    const cw = d.w * 1.5;
    const ch = cw * (H / W);
    crop = { piece: p.name, side: d.side, rect: { x: d.x - cw / 2, y: d.y - ch / 2, w: cw, h: ch }, ppm: Math.min(16, (W / d.w) * 1.15) };
    focus = { x: d.x, y: d.y, w: d.w, piece: p.name };
  }
  const outfit = buildOutfit(req.spec, req.colorway, { ppm: req.ppm ?? 3, step: isDetail ? 2.5 : 3.5, crop });
  const { scene, key } = studioScene();
  scene.add(outfit.group);
  const camera = new THREE.PerspectiveCamera(isDetail ? 14 : 18, W / H);

  if (req.shot === "angle") outfit.group.rotation.y = -0.6;
  if (req.shot === "back") outfit.group.rotation.y = Math.PI;
  outfit.group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(outfit.group);

  if (focus) {
    const mesh = outfit.meshes.find((m) => m.name === focus!.piece)!;
    // find the surface z at the focus point by raycasting toward the mesh
    const wp = new THREE.Vector3(focus.x + mesh.position.x, -focus.y + mesh.position.y, 0);
    const ray = new THREE.Raycaster(new THREE.Vector3(wp.x, wp.y, 3000), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(mesh)[0];
    const z = hit ? hit.point.z : 40;
    const fov = THREE.MathUtils.degToRad(camera.fov);
    const dist = focus.w / (W / H) / 2 / Math.tan(fov / 2);
    camera.position.set(wp.x + dist * 0.18, wp.y + dist * 0.08, z + dist);
    camera.lookAt(wp.x, wp.y, z);
    camera.near = 5;
    camera.far = dist * 10;
    camera.updateProjectionMatrix();
    // raking light to reveal weave and stitching
    key.position.set(-2200, 900, 900);
    key.intensity = 2.8;
  } else {
    frame(camera, box, W / H, 1.12);
  }
  r.render(scene, camera);
  const url = r.domElement.toDataURL("image/png");
  disposeOutfit(outfit);
  return url;
}

/**
 * Renders the full image set for one colourway, painting textures only twice
 * (full garment + high-resolution detail crop).
 */
export async function renderProduct(req: ShotRequest & { shots?: ShotKind[] }): Promise<Record<string, string>> {
  await loadFont(req.font);
  const W = req.width ?? 1600;
  const H = req.height ?? 2000;
  const shots = req.shots ?? ["front", "angle", "back", "detail", "still-life"];
  const out: Record<string, string> = {};
  const r = getRenderer(W, H);
  const main = shots.some((x) => x === "front" || x === "angle" || x === "back");
  if (main) {
    const outfit = buildOutfit(req.spec, req.colorway, { ppm: req.ppm ?? 2.4, step: 3.5 });
    const { scene } = studioScene();
    scene.add(outfit.group);
    const camera = new THREE.PerspectiveCamera(18, W / H);
    for (const shot of shots) {
      if (shot !== "front" && shot !== "angle" && shot !== "back") continue;
      outfit.group.rotation.y = shot === "angle" ? -0.6 : shot === "back" ? Math.PI : 0;
      outfit.group.updateMatrixWorld(true);
      frame(camera, new THREE.Box3().setFromObject(outfit.group), W / H, 1.12);
      r.render(scene, camera);
      out[shot] = r.domElement.toDataURL("image/png");
    }
    disposeOutfit(outfit);
  }
  if (shots.includes("detail")) out.detail = await renderShot({ ...req, shot: "detail", width: W, height: H, ppm: 0.7 });
  if (shots.includes("still-life")) out["still-life"] = await renderStillLife(req, W, H);
  return out;
}

// ─────────────────────────── still life ───────────────────────────

function proceduralTexture(w: number, h: number, fn: (x: number, y: number) => [number, number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fn(x, y);
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function travertine(seed = 1) {
  return proceduralTexture(1024, 1024, (x, y) => {
    const band = fbm(x * 0.003, y * 0.02, 4, seed);
    const pore = fbm(x * 0.09, y * 0.45, 2, seed + 5);
    const vein = Math.abs(Math.sin(y * 0.018 + band * 5));
    let v = 0.9 + (band - 0.5) * 0.07 + vein * 0.02;
    if (pore > 0.78) v -= (pore - 0.78) * 0.9;
    v += (hash2(x, y, seed) - 0.5) * 0.02;
    return [226 * v, 214 * v, 194 * v];
  });
}

export function plaster(seed = 3, tint: [number, number, number] = [236, 229, 216]) {
  return proceduralTexture(1024, 1024, (x, y) => {
    const n = fbm(x * 0.006, y * 0.006, 5, seed);
    const f = fbm(x * 0.05, y * 0.05, 2, seed + 2);
    const v = 0.95 + (n - 0.5) * 0.09 + (f - 0.5) * 0.03 + (hash2(x, y, seed) - 0.5) * 0.02;
    return [tint[0] * v, tint[1] * v, tint[2] * v];
  });
}

function sunlight(scene: THREE.Scene, dir: THREE.Vector3, intensity = 3.4) {
  const sun = new THREE.DirectionalLight("#FFE9CC", intensity);
  sun.position.copy(dir.clone().multiplyScalar(5000));
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = -3000;
  sc.right = 3000;
  sc.top = 3000;
  sc.bottom = -3000;
  sc.near = 100;
  sc.far = 12000;
  sun.shadow.radius = 6;
  sun.shadow.blurSamples = 16;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  return sun;
}

/** Invisible arcade that casts arched window shadows onto the scene around `target`. */
function arcade(scene: THREE.Scene, target: THREE.Vector3, sunDir: THREE.Vector3, arches = 3, archW = 620, archH = 1500, dist = 1800, shift = 0) {
  const W = arches * archW + 3000;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, -4000);
  shape.lineTo(W / 2, -4000);
  shape.lineTo(W / 2, archH + 4000);
  shape.lineTo(-W / 2, archH + 4000);
  shape.closePath();
  for (let i = 0; i < arches; i++) {
    const cx = -((arches - 1) * archW) / 2 + i * archW + shift;
    const hw = archW * 0.34;
    const hole = new THREE.Path();
    hole.moveTo(cx - hw, 0);
    hole.lineTo(cx + hw, 0);
    hole.lineTo(cx + hw, archH - hw);
    hole.absarc(cx, archH - hw, hw, 0, Math.PI, false);
    hole.lineTo(cx - hw, 0);
    shape.holes.push(hole);
  }
  const geo = new THREE.ShapeGeometry(shape);
  geo.translate(0, -archH * 0.45, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  mesh.position.copy(target.clone().add(sunDir.clone().multiplyScalar(dist)));
  mesh.up.set(0, 1, 0);
  mesh.lookAt(target);
  mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
}

interface FoldedSpec {
  spec: GarmentSpec;
  colorway: Colorway;
}

/** A neatly folded garment: rounded block with the garment's own textures. */
function foldedGarment(f: FoldedSpec, size: [number, number, number], pieceName?: string) {
  const pieces = buildPieces(f.spec, f.colorway);
  const piece = pieces.find((p) => p.name === (pieceName ?? pieces[0].name)) ?? pieces[0];
  const crop = piece.foldCrop;
  const cropRect = crop.rect;
  const s = new Surface(cropRect, 2.4);
  piece.paint(crop.side, s);
  const n = s.normalMap();
  const plain = new Surface({ x: cropRect.x, y: cropRect.y + cropRect.h + 200, w: cropRect.w, h: 200 }, 2.4);
  plain.fillFabric(f.spec.type === "jeans" ? "denim" : f.spec.type === "set" ? (pieceName === "top" ? f.spec.top.fabric : f.spec.bottom.fabric) : "denim", f.colorway);
  const pn = plain.normalMap();
  const tex = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const top = new THREE.MeshPhysicalMaterial({ map: tex(s.albedo, true), normalMap: tex(n, false), roughnessMap: tex(s.mr, false), metalnessMap: tex(s.mr, false), roughness: 1, metalness: 1, sheen: 0.4, sheenRoughness: 0.8 });
  const side = new THREE.MeshPhysicalMaterial({ map: tex(plain.albedo, true), normalMap: tex(pn, false), roughness: 0.92, metalness: 0, sheen: 0.4, sheenRoughness: 0.8 });
  side.color = new THREE.Color("#d9d9d9");
  const geo = new RoundedBoxGeometry(size[0], size[1], size[2], 5, Math.min(size[1] * 0.3, 16));
  const mesh = new THREE.Mesh(geo, [side, side, top, side, side, side]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function plinth(w: number, h: number, d: number, seed = 1) {
  const tex = travertine(seed);
  tex.repeat.set(w / 1400, h / 1400);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, metalness: 0 });
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 4), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function room(scene: THREE.Scene, wallTint?: [number, number, number]) {
  const wallTex = plaster(3, wallTint);
  wallTex.repeat.set(3, 2);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12000, 8000), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95 }));
  wall.position.set(0, 2400, -900);
  wall.receiveShadow = true;
  scene.add(wall);
  const floorTex = travertine(9);
  floorTex.repeat.set(5, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8, color: "#e8e1d6" }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  return { wall, floor };
}

async function renderStillLife(req: ShotRequest, W: number, H: number) {
  const r = getRenderer(W, H);
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.3;
  scene.background = new THREE.Color("#e9e2d6");
  room(scene);
  scene.add(new THREE.HemisphereLight("#FFF8EE", "#BFB3A2", 0.6));
  const sunDir = new THREE.Vector3(-0.78, 0.5, 0.38).normalize();
  sunlight(scene, sunDir, 3.0);
  const target = new THREE.Vector3(0, 900, -400);
  arcade(scene, target, sunDir, 6, 520, 1500, 1300, 180);

  const pl = plinth(760, 760, 560, 4);
  pl.position.set(0, 380, -400);
  scene.add(pl);

  if (req.spec.type === "jeans") {
    const a = foldedGarment(req, [400, 58, 290]);
    a.position.set(-10, 760 + 32, -400);
    a.rotation.y = 0.12;
    scene.add(a);
    const c = foldedGarment(req, [400, 58, 290]);
    c.position.set(4, 760 + 58 + 28, -405);
    c.rotation.y = -0.04;
    scene.add(c);
  } else {
    const b = foldedGarment(req, [420, 64, 300], "bottom");
    b.position.set(-10, 760 + 32, -400);
    b.rotation.y = -0.06;
    scene.add(b);
    const t = foldedGarment(req, [390, 74, 290], "top");
    t.position.set(6, 760 + 64 + 36, -404);
    t.rotation.y = 0.08;
    scene.add(t);
  }
  const camera = new THREE.PerspectiveCamera(24, W / H, 10, 30000);
  camera.position.set(420, 1900, 1650);
  camera.lookAt(0, 860, -400);
  r.render(scene, camera);
  return r.domElement.toDataURL("image/png");
}

// ─────────────────────────── campaign hero ───────────────────────────

export interface HeroRequest {
  width: number;
  height: number;
  font?: string;
  hanging: FoldedSpec; // set shown hanging in an arched niche
  stack: FoldedSpec[]; // denim folded on the plinth
  extra?: FoldedSpec; // folded set beside the stack
  variant?: "hero" | "denim" | "sets" | "story";
  camera?: { x: number; y: number; z: number; tx: number; ty: number; tz: number; fov: number };
}

function hanger() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#7A5A3E", roughness: 0.45 });
  const metal = new THREE.MeshStandardMaterial({ color: "#B8B2A6", roughness: 0.3, metalness: 1 });
  const curvePts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40 - 0.5;
    curvePts.push(new THREE.Vector3(t * 470, -Math.pow(Math.abs(t) * 2, 1.6) * 70, 0));
  }
  const bar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 64, 13, 12, false), wood);
  bar.castShadow = true;
  g.add(bar);
  const hookPts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 70, 0), new THREE.Vector3(10, 110, 0), new THREE.Vector3(40, 120, 0), new THREE.Vector3(55, 95, 0)];
  const hook = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hookPts), 32, 3.2, 8, false), metal);
  hook.castShadow = true;
  g.add(hook);
  return g;
}

export async function renderHero(req: HeroRequest): Promise<string> {
  await loadFont(req.font);
  const { width: W, height: H } = req;
  const r = getRenderer(W, H);
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.28;
  scene.background = new THREE.Color("#e6dfd2");
  const wallTint: [number, number, number] = req.variant === "denim" ? [230, 224, 213] : [238, 231, 219];

  // wall with an arched niche
  const wallTex = plaster(5, wallTint);
  wallTex.repeat.set(4, 3);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.96 });
  const nicheW = 980;
  const nicheH = 2100;
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-6000, 0);
  wallShape.lineTo(6000, 0);
  wallShape.lineTo(6000, 6000);
  wallShape.lineTo(-6000, 6000);
  wallShape.closePath();
  const nx = -620;
  const hole = new THREE.Path();
  hole.moveTo(nx - nicheW / 2, 0);
  hole.lineTo(nx + nicheW / 2, 0);
  hole.lineTo(nx + nicheW / 2, nicheH - nicheW / 2);
  hole.absarc(nx, nicheH - nicheW / 2, nicheW / 2, 0, Math.PI, false);
  hole.lineTo(nx - nicheW / 2, 0);
  wallShape.holes.push(hole);
  const wallGeo = new THREE.ShapeGeometry(wallShape, 48);
  // planar UVs in mm
  const uv = wallGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3000, uv.getY(i) / 3000);
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.z = -600;
  wall.receiveShadow = true;
  wall.castShadow = true;
  scene.add(wall);
  // niche depth (extruded arch reveal)
  const reveal = new THREE.Shape();
  reveal.moveTo(-nicheW / 2, 0);
  reveal.lineTo(nicheW / 2, 0);
  reveal.lineTo(nicheW / 2, nicheH - nicheW / 2);
  reveal.absarc(0, nicheH - nicheW / 2, nicheW / 2, 0, Math.PI, false);
  reveal.lineTo(-nicheW / 2, 0);
  const revealGeo = new THREE.ExtrudeGeometry(reveal, { depth: 380, bevelEnabled: false, curveSegments: 48 });
  const revealMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.96, side: THREE.BackSide });
  const revealMesh = new THREE.Mesh(revealGeo, revealMat);
  revealMesh.position.set(nx, 0, -980);
  revealMesh.receiveShadow = true;
  revealMesh.castShadow = true;
  scene.add(revealMesh);
  const nicheBack = new THREE.Mesh(new THREE.PlaneGeometry(nicheW + 20, nicheH + 20), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.96, color: "#f2ede4" }));
  nicheBack.position.set(nx, nicheH / 2, -979);
  nicheBack.receiveShadow = true;
  scene.add(nicheBack);

  const floorTex = travertine(11);
  floorTex.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78, color: "#ece5d9" }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  scene.add(new THREE.HemisphereLight("#FFF7EC", "#BBAE9C", 0.5));
  sunlight(scene, new THREE.Vector3(-0.62, 0.55, 0.56).normalize(), 3.8);
  arcade(scene, new THREE.Vector3(0, 1100, -600), new THREE.Vector3(-0.62, 0.55, 0.56).normalize(), 5, 820, 1900, 2200, 300);

  // hanging set inside the niche
  const hang = buildOutfit(req.hanging.spec, req.hanging.colorway, { ppm: 1.8, step: 6 });
  const topMesh = hang.meshes.find((m) => m.name === "top") ?? hang.meshes[0];
  const hangGroup = new THREE.Group();
  topMesh.removeFromParent();
  topMesh.position.set(0, 0, 0);
  topMesh.scale.setScalar(0.92);
  topMesh.castShadow = true;
  hangGroup.add(topMesh);
  const hg = hanger();
  hg.position.set(0, 22, -14);
  hangGroup.add(hg);
  hangGroup.position.set(nx, 1720, -820);
  scene.add(hangGroup);

  // plinth + folded stack
  const pl = plinth(1050, 760, 640, 2);
  pl.position.set(560, 380, -360);
  scene.add(pl);
  let y = 760;
  req.stack.forEach((f, i) => {
    const h = 66;
    const m = foldedGarment(f, [430, h, 300]);
    m.position.set(430 + (i % 2 ? 14 : -8), y + h / 2, -360 + (i % 2 ? 6 : -4));
    m.rotation.y = (i % 2 ? 0.05 : -0.04) + i * 0.01;
    scene.add(m);
    y += h - 2;
  });
  if (req.extra) {
    let y2 = 760;
    const b = foldedGarment(req.extra, [400, 64, 290], "bottom");
    b.position.set(860, y2 + 32, -330);
    b.rotation.y = -0.12;
    scene.add(b);
    y2 += 62;
    const t = foldedGarment(req.extra, [380, 72, 285], "top");
    t.position.set(866, y2 + 36, -334);
    t.rotation.y = -0.08;
    scene.add(t);
  }

  const cam = req.camera ?? { x: 120, y: 1250, z: 3300, tx: 40, ty: 1080, tz: -500, fov: 32 };
  const camera = new THREE.PerspectiveCamera(cam.fov, W / H, 10, 30000);
  camera.position.set(cam.x, cam.y, cam.z);
  camera.lookAt(cam.tx, cam.ty, cam.tz);
  r.render(scene, camera);
  disposeOutfit(hang);
  return r.domElement.toDataURL("image/png");
}

// ─────────────────────────── GLB export ───────────────────────────

export interface ModelExport {
  glb: string; // base64
  albedo: Record<string, string>; // piece name → jpeg data url (front & back packed)
}

/**
 * Exports a lightweight GLB (metres, Y-up) for the interactive viewer, plus
 * per-colour albedo textures that the viewer swaps at runtime.
 */
export async function exportModel(req: { spec: GarmentSpec; colorway: Colorway; font?: string; ppm?: number }): Promise<ModelExport> {
  await loadFont(req.font);
  const outfit = buildOutfit(req.spec, req.colorway, { ppm: req.ppm ?? 1.25, step: 7 });
  const root = new THREE.Group();
  root.name = "BAGDATLI";
  root.scale.setScalar(0.001);
  root.add(outfit.group);
  // downscale normal maps for the web
  const albedo: Record<string, string> = {};
  outfit.meshes.forEach((m, i) => {
    const mats = m.material as THREE.MeshPhysicalMaterial[];
    mats.forEach((mat, side) => {
      mat.name = `${m.name}-${side === 0 ? "front" : "back"}`;
      for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap"] as const) {
        const t = mat[k];
        if (t) t.userData.mimeType = "image/jpeg";
      }
    });
    albedo[`${m.name}-front`] = outfit.maps[i].front.albedo.toDataURL("image/jpeg", 0.86);
    albedo[`${m.name}-back`] = outfit.maps[i].back.albedo.toDataURL("image/jpeg", 0.86);
  });
  const exporter = new GLTFExporter();
  const buf = (await exporter.parseAsync(root, { binary: true, maxTextureSize: 2048 })) as ArrayBuffer;
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  disposeOutfit(outfit);
  return { glb: btoa(bin), albedo };
}

export async function paintOnly(req: ShotRequest) {
  // debugging helper: returns the front albedo of the first piece
  await loadFont(req.font);
  const p = buildPieces(req.spec, req.colorway)[0];
  const m = paintPiece(p, req.ppm ?? 1.5);
  return m.front.albedo.toDataURL("image/jpeg", 0.9);
}

declare global {
  interface Window {
    BRAND_STUDIO: Record<string, unknown>;
  }
}
window.BRAND_STUDIO = { renderShot, renderProduct, renderHero, exportModel, paintOnly };
