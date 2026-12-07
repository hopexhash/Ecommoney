"use client";

/** Round "scroll down" button in the hero: glides smoothly to the next section. */
export function ScrollCue({ target }: { target: string }) {
  return (
    <a
      href={`#${target}`}
      style={{ "--d": "800ms", "--di": "1250ms" } as React.CSSProperties}
      className="rise absolute bottom-0 left-1/2 flex h-14 w-14 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-white text-espresso shadow-[0_6px_24px_rgba(25,25,25,0.12)] transition-colors lg:bottom-6 lg:h-11 lg:w-11 lg:translate-y-0 lg:border lg:border-white/60 lg:bg-transparent lg:text-white lg:shadow-none lg:hover:bg-white lg:hover:text-espresso"
      aria-label="Scroll to products"
      onClick={(e) => {
        const el = document.getElementById(target);
        if (!el) return;
        e.preventDefault();
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 76;
        const top = el.getBoundingClientRect().top + window.scrollY - header - 16;
        window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      }}
    >
      <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true">
        <path d="m1 1.5 5 5 5-5" stroke="currentColor" />
      </svg>
    </a>
  );
}
