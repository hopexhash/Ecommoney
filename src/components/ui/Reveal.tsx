"use client";

import { useEffect, useRef, type ElementType, type ReactNode, type RefObject } from "react";

/** Adds `is-visible` to the element the first time it scrolls into view. */
export function useRevealOnce(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/**
 * Scroll-triggered reveal, played once (the observer disconnects after the
 * first intersection, so scrolling up and down never replays it).
 *  - fade:    the block fades and rises
 *  - image:   clip-path unveil with a gentle settle of the image inside
 *  - words:   word-by-word rise of a <SplitWords> headline inside
 *  - stagger: direct children rise one after another (product grids, lists)
 * Content stays visible without JS and with reduced motion (handled in CSS).
 */
export function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  variant = "fade",
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  variant?: "fade" | "image" | "words" | "stagger";
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  useRevealOnce(ref);
  const cls = { fade: "reveal", image: "reveal-image", words: "reveal-words", stagger: "reveal-stagger" }[variant];
  return (
    <Tag
      ref={ref}
      className={`${cls} ${className}`}
      style={delay ? ({ "--reveal-delay": `${delay}ms` } as React.CSSProperties) : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
