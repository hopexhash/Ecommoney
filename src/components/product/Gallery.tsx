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
import { ArrowLeft, ArrowRight, CloseIcon, CubeIcon } from "@/components/ui/Icons";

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

  const desktopImg = useRef<(HTMLDivElement | null)[]>([]);
  const [activeDesktop, setActiveDesktop] = useState(0);
  useEffect(() => {
    const els = desktopImg.current.filter(Boolean) as HTMLDivElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio)[0];
        if (vis) setActiveDesktop(Number((vis.target as HTMLElement).dataset.index));
      },
      { threshold: [0.35, 0.6] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [first]);

  const scrollToImage = (i: number) => {
    setShow3d(false);
    desktopImg.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="md:flex md:gap-4 lg:gap-6">
      {/* Thumbnails (desktop, sticky) */}
      <div className="hidden w-[60px] shrink-0 md:block lg:w-[68px]">
        <ul className="stagger-in sticky top-[calc(var(--header-h)+1.5rem)] flex flex-col gap-2.5" aria-label="Product images">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => scrollToImage(i)}
                aria-label={`Show image ${i + 1}: ${ROLE_LABEL[img.role]}`}
                aria-current={!show3d && i === activeDesktop}
                className={`relative block aspect-[4/5] w-full overflow-hidden bg-tile transition-opacity ${!show3d && i === activeDesktop ? "opacity-100 outline outline-1 outline-offset-2 outline-espresso" : "opacity-55 hover:opacity-100"}`}
              >
                <Image src={img.src} alt="" fill sizes="70px" className="object-cover" />
              </button>
            </li>
          ))}
          {model && (
            <li>
              <button
                type="button"
                onClick={() => {
                  setShow3d(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                aria-pressed={show3d}
                className={`flex aspect-[4/5] w-full flex-col items-center justify-center gap-1 border text-espresso transition-colors ${show3d ? "border-espresso bg-cream" : "border-line hover:border-espresso"}`}
              >
                <CubeIcon size={18} />
                <span className="text-[9px] font-medium uppercase tracking-[0.16em]">3D</span>
              </button>
            </li>
          )}
        </ul>
      </div>

      {/* Stacked editorial gallery (desktop) */}
      <div className="relative hidden flex-1 md:block lg:w-[min(calc((100svh-var(--header-h)-var(--announce-h)-9rem)*0.8),calc(100vw-var(--gutter)*2-38rem),620px)] 3xl:w-[min(calc((100svh-var(--header-h)-var(--announce-h)-9rem)*0.8),720px)] lg:flex-none">
        {show3d && model && isDesktop && (
          <div className="relative mb-2.5 aspect-[4/5] overflow-hidden bg-tile">
            <Viewer3D src={model.src} textureBase={model.textureBase} title={title} />
            <button type="button" onClick={() => setShow3d(false)} className="absolute right-4 top-4 flex h-10 items-center gap-2 bg-white/90 px-3 text-[10.5px] font-medium uppercase tracking-[0.16em] text-espresso hover:bg-white">
              <CloseIcon size={14} /> Close 3D
            </button>
          </div>
        )}
        <div className="flex flex-col gap-2.5">
          {images.map((img, i) => (
            <div
              key={img.src}
              ref={(el) => {
                desktopImg.current[i] = el;
              }}
              data-index={i}
              className={`relative aspect-[4/5] scroll-mt-[calc(var(--header-h)+1rem)] overflow-hidden bg-tile ${i === 0 ? "enter-image" : ""}`}
            >
              <ZoomImage image={img} onOpen={() => setLightbox(i)} priority={i === 0} />
              <ImageBadge image={img} />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile swipe track */}
      <div className="relative -mx-(--gutter) md:hidden">
        {show3d && model ? (
          <div className="relative aspect-[4/5] bg-tile">
            {!isDesktop && <Viewer3D src={model.src} textureBase={model.textureBase} title={title} />}
            <button type="button" onClick={() => setShow3d(false)} className="absolute right-3 top-3 flex h-10 items-center gap-2 bg-ivory/90 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-espresso">
              <CloseIcon size={14} /> Close 3D
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
            <div
              ref={track}
              onScroll={onTrackScroll}
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
              aria-roledescription="carousel"
              aria-label={`${title} images`}
              tabIndex={0}
            >
              {images.map((img, i) => (
                <button
                  key={img.src}
                  type="button"
                  className="relative aspect-[4/5] w-full shrink-0 snap-center bg-tile"
                  onClick={() => setLightbox(i)}
                  aria-label={`Image ${i + 1} of ${images.length}: ${img.alt}. Open fullscreen`}
                >
                  <Image src={img.src} alt={img.alt} fill sizes="100vw" loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} className="object-cover" />
                </button>
              ))}
            </div>
            {current && <ImageBadge image={current} />}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden="true">
              {images.map((img, i) => (
                <span key={img.src} className={`h-[2px] transition-all duration-300 ${i === index ? "w-6 bg-espresso" : "w-3 bg-espresso/25"}`} />
              ))}
            </div>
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

/** Image labels are switched off for now (images are labelled in their alt text). */
function ImageBadge(_props: { image: ProductImage }) {
  return null;
}

/**
 * Desktop gallery image: a click opens the fullscreen viewer, where a second
 * click zooms in.
 */
function ZoomImage({ image, onOpen, priority }: { image: ProductImage; onOpen: () => void; priority: boolean }) {
  return (
    <button
      type="button"
      className="group absolute inset-0 block h-full w-full cursor-zoom-in overflow-hidden"
      onClick={onOpen}
      aria-label={`${image.alt}. Open fullscreen`}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        preload={priority}
        sizes="(min-width:1280px) 52vw, (min-width:768px) 55vw, 100vw"
        className="object-cover"
      />
    </button>
  );
}

/**
 * Fullscreen viewer: fades in on the packshot grey, image centred; a click
 * zooms in at that point and the zoomed image follows the pointer, a second
 * click zooms out. Round previous / close / next buttons sit at the bottom.
 */
function Lightbox({ images, start, title, onClose }: { images: ProductImage[]; start: number; title: string; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [zoom, setZoom] = useState(false);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const img = images[i];

  const go = useCallback(
    (d: number) => {
      setZoom(false);
      setI((n) => (n + d + images.length) % images.length);
    },
    [images.length],
  );

  // Animate in on mount, animate out before unmounting.
  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(r);
  }, []);
  const close = useCallback(() => {
    setShown(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(onClose, reduced ? 0 : 320);
  }, [onClose]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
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
  }, [go, close]);

  const at = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const round = "flex items-center justify-center rounded-full bg-white text-espresso shadow-[0_4px_18px_rgba(25,25,25,0.10)] transition-transform duration-300 hover:scale-105";

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — fullscreen gallery`}
      className={`fixed inset-0 z-[80] bg-tile outline-none transition-opacity duration-500 ease-[var(--ease-luxe)] motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`}
    >
      <p className="label absolute left-5 top-5 z-[1] text-muted md:left-8 md:top-7" aria-live="polite">
        {i + 1} / {images.length}
      </p>
      <div
        className={`absolute inset-x-0 bottom-24 top-14 overflow-hidden transition-[scale,opacity] duration-500 ease-[var(--ease-luxe)] motion-reduce:transition-none md:bottom-28 md:top-8 ${shown ? "scale-100 opacity-100" : "scale-[0.97] opacity-0"} ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onClick={(e) => {
          if (zoom) return setZoom(false);
          setPan(at(e));
          setZoom(true);
        }}
        onMouseMove={(e) => zoom && setPan(at(e))}
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
        onTouchMove={(e) => {
          if (!zoom || e.touches.length !== 1) return;
          const r = e.currentTarget.getBoundingClientRect();
          setPan({ x: 100 - ((e.touches[0].clientX - r.left) / r.width) * 100, y: 100 - ((e.touches[0].clientY - r.top) / r.height) * 100 });
        }}
        onTouchEnd={(e) => {
          if (zoom || touch.current === null) return;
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
          className="animate-[fade-in_0.4s_ease-out] select-none object-contain transition-[transform] duration-500 ease-[var(--ease-luxe)]"
          style={{ transform: `scale(${zoom ? 2.2 : 1})`, transformOrigin: `${pan.x}% ${pan.y}%` }}
          draggable={false}
        />
      </div>
      <div className={`absolute inset-x-0 bottom-6 flex items-center justify-center gap-4 transition-[translate,opacity] duration-500 ease-[var(--ease-luxe)] md:bottom-9 ${shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
        <button type="button" className={`${round} h-11 w-11`} onClick={() => go(-1)} aria-label="Previous image">
          <ArrowLeft size={15} />
        </button>
        <button type="button" className={`${round} h-14 w-14`} onClick={close} aria-label="Close fullscreen gallery">
          <CloseIcon size={18} />
        </button>
        <button type="button" className={`${round} h-11 w-11`} onClick={() => go(1)} aria-label="Next image">
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
