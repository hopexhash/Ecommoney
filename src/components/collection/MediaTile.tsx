"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CollectionMedia } from "@/data/collection-media";

/**
 * Two-column editorial tile in a product grid. Videos are muted, looping and
 * only load and play while on screen; with reduced motion the poster is shown.
 */
export function MediaTile({ media }: { media: CollectionMedia }) {
  const box = media.focus ? { objectPosition: media.focus } : undefined;
  const frame = (
    <div className="img-zoom relative aspect-[8/5] overflow-hidden bg-tile">
      {media.type === "video" ? (
        <TileVideo media={media} />
      ) : (
        <Image src={media.src} alt={media.alt} fill sizes="(min-width:1280px) 40vw, (min-width:768px) 66vw, 100vw" className="object-cover" style={box} />
      )}
    </div>
  );
  return (
    <figure className="group">
      {media.href ? (
        <Link href={media.href} className="block" aria-label={media.title ?? media.alt}>
          {frame}
        </Link>
      ) : (
        frame
      )}
      {media.title && (
        <figcaption className="mt-4 text-center">
          <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-espresso">{media.title}</span>
          {media.href && <span className="mt-1 block text-[11px] uppercase tracking-[0.18em] text-muted transition-colors group-hover:text-espresso">Discover</span>}
        </figcaption>
      )}
    </figure>
  );
}

function TileVideo({ media }: { media: CollectionMedia }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload === "none") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const style = media.focus ? { objectPosition: media.focus } : undefined;
  if (still && media.poster) return <Image src={media.poster} alt={media.alt} fill sizes="66vw" className="object-cover" style={style} />;
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      style={style}
      src={media.src}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={media.alt}
    />
  );
}
