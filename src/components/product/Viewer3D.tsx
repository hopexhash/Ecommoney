"use client";

/**
 * Interactive 3D viewer for a product's GLB model. three.js and its loaders
 * are imported dynamically, so they are only downloaded once a shopper opens
 * the viewer. Colourways swap the albedo maps onto the shared mesh.
 */
import { useEffect, useRef, useState } from "react";
import { PlusIcon, MinusIcon, RotateIcon } from "@/components/ui/Icons";

type Status = { phase: "loading"; progress: number } | { phase: "ready" } | { phase: "error"; message: string };

interface Api {
  setTextures(base?: string): void;
  zoom(f: number): void;
  reset(): void;
}

export default function Viewer3D({ src, textureBase, title }: { src: string; textureBase?: string; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [status, setStatus] = useState<Status>({ phase: "loading", progress: 0 });
  const initialTextures = useRef(textureBase);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const [THREE, { GLTFLoader }, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/controls/OrbitControls.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      const el = host.current;
      if (disposed || !el) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 0.95;
      renderer.domElement.style.touchAction = "none";
      renderer.domElement.setAttribute("aria-hidden", "true");
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.75;
      const key = new THREE.DirectionalLight(0xfff4e6, 1.6);
      key.position.set(-1.5, 2, 2.5);
      scene.add(key, new THREE.HemisphereLight(0xf5f2eb, 0x29231f, 0.5));

      const camera = new THREE.PerspectiveCamera(28, 1, 1, 30000);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.rotateSpeed = 0.7;
      controls.autoRotate = !reduced;
      controls.autoRotateSpeed = 0.9;
      controls.minPolarAngle = Math.PI * 0.18;
      controls.maxPolarAngle = Math.PI * 0.82;
      controls.addEventListener("start", () => (controls.autoRotate = false));

      let frame = 0;
      let needs = true;
      const requestRender = () => (needs = true);
      controls.addEventListener("change", requestRender);
      const loop = () => {
        frame = requestAnimationFrame(loop);
        const moved = controls.update();
        if (needs || moved || controls.autoRotate) {
          renderer.render(scene, camera);
          needs = false;
        }
      };

      const resize = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        requestRender();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // Pause when off-screen.
      let visible = true;
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !frame) loop();
        if (!visible && frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      });
      io.observe(el);

      const loader = new GLTFLoader();
      const texLoader = new THREE.TextureLoader();
      const materials = new Map<string, InstanceType<typeof THREE.MeshStandardMaterial>>();
      const originals = new Map<string, InstanceType<typeof THREE.Texture> | null>();
      const loaded = new Map<string, InstanceType<typeof THREE.Texture>>();
      let home = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
      let currentBase: string | undefined;
      let defaultBase: string | undefined;

      const setTextures = (base?: string) => {
        currentBase = base;
        materials.forEach((mat, name) => {
          if (!base || base === defaultBase) {
            mat.map = originals.get(name) ?? mat.map;
            mat.needsUpdate = true;
            requestRender();
            return;
          }
          const url = `${base}/${name}.jpg`;
          const apply = (t: InstanceType<typeof THREE.Texture>) => {
            if (currentBase !== base) return;
            mat.map = t;
            mat.needsUpdate = true;
            requestRender();
          };
          const cached = loaded.get(url);
          if (cached) return apply(cached);
          texLoader.load(url, (t) => {
            t.flipY = false;
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            loaded.set(url, t);
            apply(t);
          });
        });
      };

      api.current = {
        setTextures,
        zoom(f) {
          const dir = camera.position.clone().sub(controls.target);
          const len = THREE.MathUtils.clamp(dir.length() * f, controls.minDistance, controls.maxDistance);
          camera.position.copy(controls.target).add(dir.setLength(len));
          requestRender();
        },
        reset() {
          camera.position.copy(home.pos);
          controls.target.copy(home.target);
          controls.autoRotate = !reduced;
          requestRender();
        },
      };

      loader.load(
        src,
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          root.traverse((o) => {
            const mesh = o as InstanceType<typeof THREE.Mesh>;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats as InstanceType<typeof THREE.MeshStandardMaterial>[]) {
              if (m.name) {
                materials.set(m.name, m);
                originals.set(m.name, m.map);
              }
            }
          });
          // The GLB is in millimetres, centred at the origin.
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const centre = box.getCenter(new THREE.Vector3());
          root.position.sub(centre);
          scene.add(root);
          const fov = (camera.fov * Math.PI) / 180;
          const dist = (Math.max(size.y, size.x / camera.aspect) / 2 / Math.tan(fov / 2)) * 1.18;
          camera.position.set(dist * 0.12, size.y * 0.04, dist);
          controls.target.set(0, 0, 0);
          controls.minDistance = dist * 0.32;
          controls.maxDistance = dist * 1.6;
          home = { pos: camera.position.clone(), target: controls.target.clone() };
          defaultBase = initialTextures.current;
          setStatus({ phase: "ready" });
          requestRender();
          loop();
        },
        (e) => {
          if (e.total) setStatus({ phase: "loading", progress: e.loaded / e.total });
        },
        () => setStatus({ phase: "error", message: "The 3D model could not be loaded." }),
      );

      cleanup = () => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        io.disconnect();
        controls.dispose();
        loaded.forEach((t) => t.dispose());
        scene.traverse((o) => {
          const mesh = o as InstanceType<typeof THREE.Mesh>;
          if (!mesh.isMesh) return;
          mesh.geometry.dispose();
          (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => {
            const sm = m as InstanceType<typeof THREE.MeshStandardMaterial>;
            [sm.map, sm.normalMap, sm.roughnessMap].forEach((t) => t?.dispose());
            m.dispose();
          });
        });
        envRT.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        api.current = null;
      };
    })().catch(() => setStatus({ phase: "error", message: "3D viewing is not supported on this device." }));

    return () => {
      disposed = true;
      cleanup();
    };
  }, [src]);

  useEffect(() => {
    if (status.phase === "ready") api.current?.setTextures(textureBase);
  }, [textureBase, status.phase]);

  return (
    <div className="relative h-full w-full" role="region" aria-label={`Interactive 3D model of ${title}. Drag to rotate, scroll or pinch to zoom.`}>
      <div ref={host} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      {status.phase === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-muted" role="status">
          <span className="label">Loading 3D model</span>
          <span className="block h-px w-40 bg-line">
            <span className="block h-px bg-espresso transition-[width] duration-300" style={{ width: `${Math.round(status.progress * 100)}%` }} />
          </span>
        </div>
      )}
      {status.phase === "error" && (
        <p className="absolute inset-0 flex items-center justify-center p-8 text-center text-[13px] text-muted" role="alert">
          {status.message}
        </p>
      )}
      {status.phase === "ready" && (
        <>
          <p className="label pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-[10px] text-muted">Drag to rotate · Pinch or scroll to zoom</p>
          <div className="absolute bottom-4 right-4 flex flex-col border border-line bg-ivory/90">
            <button type="button" className="flex h-10 w-10 items-center justify-center hover:bg-cream" onClick={() => api.current?.zoom(0.8)} aria-label="Zoom in">
              <PlusIcon size={16} />
            </button>
            <button type="button" className="flex h-10 w-10 items-center justify-center border-t border-line hover:bg-cream" onClick={() => api.current?.zoom(1.25)} aria-label="Zoom out">
              <MinusIcon size={16} />
            </button>
            <button type="button" className="flex h-10 w-10 items-center justify-center border-t border-line hover:bg-cream" onClick={() => api.current?.reset()} aria-label="Reset view">
              <RotateIcon size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
