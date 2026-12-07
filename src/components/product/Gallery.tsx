"use client";

/**
 * Reusable product gallery: thumbnails + hover zoom on desktop, swipeable
 * track on mobile, fullscreen viewer with zoom, and an optional lazy 3D view.
 * Works with any ProductImage list, so manufacturer photography can replace
 * the renders without code changes (images flagged `rendered` get a label).
 */
import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/commerce/types";
import { ArrowLeft, ArrowRight, CloseIcon, CubeIcon, ExpandIcon, PlusIcon, MinusIcon } from "@/components/ui/Icons";

const Viewer3D = dynamic(() => import("./Viewer3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center" role="status">
      <span className="label text-muted">Preparing 3D viewer</span>
    </div>
  ),
});

const ROLE_LABEL: Record<ProductImage["role"], string> = {
  "render-front": "Front",
  model: "On model",
  "render-angle": "Three-quarter",
  "render-back": "Back",
  detail: "Detail",
  lifestyle: "Still life",
};

export function Gallery({ images, title, model }: { images: ProductImage[]; title: string; model?: { src: string; textureBase?: string } }) {
  const [index, setIndex] = useState(0);
  const [show3d, setShow3d] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktop();
  const current = images[index] ?? images[0];

  // Reset when the colourway (image set) changes.
  const first = images[0]?.src;
  useEffect(() => {
    setIndex(0);
    track.current?.scrollTo({ left: 0 });
  }, [first]);

  const onTrackScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  const goMobile = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="md:flex md:gap-4 lg:gap-5">
      {/* Thumbnails (desktop) */}
      <ul className="hidden w-[68px] shrink-0 flex-col gap-3 md:flex lg:w-[76px]" aria-label="Product images">
        {images.map((img, i) => (
          <li key={img.src}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                setShow3d(false);
              }}
              aria-label={`Show image ${i + 1}: ${ROLE_LABEL[img.role]}`}
              aria-current={!show3d && i === index}
              className={`relative block aspect-[4/5] w-full overflow-hidden bg-[#EDE9E2] outline-offset-2 transition-opacity ${!show3d && i === index ? "opacity-100 ring-1 ring-espresso" : "opacity-60 hover:opacity-100"}`}
            >
              <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
        {model && (
          <li>
            <button
              type="button"
              onClick={() => setShow3d(true)}
              aria-pressed={show3d}
              className={`flex aspect-[4/5] w-full flex-col items-center justify-center gap-1.5 border text-espresso transition-colors ${show3d ? "border-espresso bg-cream" : "border-line hover:border-espresso"}`}
            >
              <CubeIcon size={20} />
              <span className="text-[9.5px] font-medium uppercase tracking-[0.16em]">3D</span>
            </button>
          </li>
        )}
      </ul>

      {/* Main stage (desktop) */}
      <div className="relative hidden flex-1 md:block">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#EDE9E2]">
          {show3d && model ? (
            isDesktop ? <Viewer3D src={model.src} textureBase={model.textureBase} title={title} /> : null
          ) : (
            <ZoomImage key={current.src} image={current} onOpen={() => setLightbox(index)} priority={index === 0} />
          )}
          {!show3d && current.rendered && <RenderBadge />}
          {!show3d && (
            <button
              type="button"
              onClick={() => setLightbox(index)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center bg-ivory/90 text-espresso hover:bg-ivory"
              aria-label="Open fullscreen gallery"
            >
              <ExpandIcon size={18} />
            </button>
          )}
          {show3d && (
            <button type="button" onClick={() => setShow3d(false)} className="absolute right-4 top-4 flex h-10 items-center gap-2 bg-ivory/90 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-espresso hover:bg-ivory">
              <CloseIcon size={14} /> Close 3D
            </button>
          )}
        </div>
      </div>

      {/* Mobile swipe track */}
      <div className="relative -mx-(--gutter) md:hidden">
        {show3d && model ? (
          <div className="relative aspect-[4/5] bg-[#EDE9E2]">
            {!isDesktop && <Viewer3D src={model.src} textureBase={model.textureBase} title={title} />}
            <button type="button" onClick={() => setShow3d(false)} className="absolute right-3 top-3 flex h-10 items-center gap-2 bg-ivory/90 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-espresso">
              <CloseIcon size={14} /> Close 3D
            </button>
          </div>
        ) : (
          <>
            <div
              ref={track}
              onScroll={onTrackScroll}
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
              aria-roledescription="carousel"
              aria-label={`${title} images`}
              tabIndex={0}
            >
              {images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  className="relative aspect-[4/5] w-full shrink-0 snap-center bg-[#EDE9E2]"
                  onClick={() => setLightbox(i)}
                  aria-label={`Image ${i + 1} of ${images.length}: ${img.alt}. Open fullscreen`}
                >
                  <Image src={img.src} alt={img.alt} fill sizes="100vw" loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} className="object-cover" />
                </button>
              ))}
            </div>
            {current?.rendered && <RenderBadge />}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden="true">
              {images.map((img, i) => (
                <span key={img.src} className={`h-[3px] transition-all duration-300 ${i === index ? "w-6 bg-espresso" : "w-3 bg-espresso/25"}`} />
              ))}
            </div>
            <span className="sr-only" aria-live="polite">{`Image ${index + 1} of ${images.length}`}</span>
          </>
        )}
        <div className="mt-3 flex items-center justify-between px-(--gutter)">
          <div className="flex gap-2">
            {!show3d && (
              <>
                <button type="button" className="flex h-9 w-9 items-center justify-center border border-line" onClick={() => goMobile(Math.max(0, index - 1))} aria-label="Previous image" disabled={index === 0}>
                  <ArrowLeft size={15} />
                </button>
                <button type="button" className="flex h-9 w-9 items-center justify-center border border-line" onClick={() => goMobile(Math.min(images.length - 1, index + 1))} aria-label="Next image" disabled={index === images.length - 1}>
                  <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
          {model && !show3d && (
            <button type="button" onClick={() => setShow3d(true)} className="flex h-9 items-center gap-2 border border-line px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-espresso">
              <CubeIcon size={16} /> View in 3D
            </button>
          )}
        </div>
      </div>

      {lightbox !== null && <Lightbox images={images} start={lightbox} title={title} onClose={() => setLightbox(null)} />}
    </div>
  );
}

/** Only one 3D viewer (one WebGL context) is mounted: in the visible layout. */
function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desktop;
}

function RenderBadge() {
  return (
    <span className="pointer-events-none absolute bottom-4 left-4 bg-ivory/85 px-2.5 py-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-muted md:bottom-4" title="This image is a computer-generated 3D render of the garment, not a photograph.">
      3D render
    </span>
  );
}

/** Desktop hover zoom: magnifies 2× and follows the pointer. */
function ZoomImage({ image, onOpen, priority }: { image: ProductImage; onOpen: () => void; priority: boolean }) {
  const [origin, setOrigin] = useState<string | null>(null);
  return (
    <button
      type="button"
      className="absolute inset-0 block h-full w-full cursor-zoom-in overflow-hidden"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      onMouseLeave={() => setOrigin(null)}
      onClick={onOpen}
      aria-label={`${image.alt}. Open fullscreen`}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        preload={priority}
        sizes="(min-width:1280px) 50vw, (min-width:768px) 55vw, 100vw"
        className="object-cover transition-transform duration-500 ease-[var(--ease-luxe)]"
        style={origin ? { transform: "scale(1.9)", transformOrigin: origin } : undefined}
      />
    </button>
  );
}

function Lightbox({ images, start, title, onClose }: { images: ProductImage[]; start: number; title: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const img = images[i];

  const go = useCallback(
    (d: number) => {
      setZoom(1);
      setI((n) => (n + d + images.length) % images.length);
    },
    [images.length],
  );

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const firstEl = f[0];
        const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, [go, onClose]);

  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${title} — fullscreen gallery`} className="fixed inset-0 z-[80] flex flex-col bg-ivory outline-none">
      <div className="flex h-16 shrink-0 items-center justify-between px-4 md:px-8">
        <p className="label text-muted" aria-live="polite">
          {i + 1} / {images.length}
          {img.rendered && <span className="ml-3 text-[10px]">· 3D render</span>}
        </p>
        <div className="flex items-center gap-1">
          <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-cream" onClick={() => setZoom((z) => Math.min(3, z + 0.75))} aria-label="Zoom in">
            <PlusIcon size={18} />
          </button>
          <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-cream" onClick={() => setZoom((z) => Math.max(1, z - 0.75))} aria-label="Zoom out" disabled={zoom === 1}>
            <MinusIcon size={18} />
          </button>
          <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-cream" onClick={onClose} aria-label="Close fullscreen gallery">
            <CloseIcon size={20} />
          </button>
        </div>
      </div>
      <div
        className={`relative min-h-0 flex-1 overflow-hidden ${zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onClick={(e) => {
          if (zoom > 1) return setZoom(1);
          const r = e.currentTarget.getBoundingClientRect();
          setPan({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          setZoom(2.2);
        }}
        onMouseMove={(e) => {
          if (zoom === 1) return;
          const r = e.currentTarget.getBoundingClientRect();
          setPan({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
        onTouchMove={(e) => {
          if (zoom === 1 || e.touches.length !== 1) return;
          const r = e.currentTarget.getBoundingClientRect();
          setPan({ x: 100 - ((e.touches[0].clientX - r.left) / r.width) * 100, y: 100 - ((e.touches[0].clientY - r.top) / r.height) * 100 });
        }}
        onTouchEnd={(e) => {
          if (zoom > 1 || touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <Image
          key={img.src}
          src={img.src}
          alt={img.alt}
          fill
          sizes="100vw"
          quality={90}
          className="select-none object-contain transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoom})`, transformOrigin: `${pan.x}% ${pan.y}%` }}
          draggable={false}
        />
      </div>
      <div className="flex h-20 shrink-0 items-center justify-center gap-3">
        <button type="button" className="flex h-11 w-11 items-center justify-center border border-line hover:border-espresso" onClick={() => go(-1)} aria-label="Previous image">
          <ArrowLeft size={16} />
        </button>
        <div className="hidden gap-2 sm:flex">
          {images.map((im, n) => (
            <button
              key={im.src}
              type="button"
              onClick={() => {
                setZoom(1);
                setI(n);
              }}
              aria-label={`Show image ${n + 1}`}
              aria-current={n === i}
              className={`relative h-12 w-10 overflow-hidden bg-[#EDE9E2] ${n === i ? "ring-1 ring-espresso" : "opacity-60 hover:opacity-100"}`}
            >
              <Image src={im.src} alt="" fill sizes="40px" className="object-cover" />
            </button>
          ))}
        </div>
        <button type="button" className="flex h-11 w-11 items-center justify-center border border-line hover:border-espresso" onClick={() => go(1)} aria-label="Next image">
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
