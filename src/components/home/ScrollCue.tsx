"use client";

/** Round "scroll down" button in the hero: glides smoothly to the next section. */
export function ScrollCue({ target }: { target: string }) {
  return (
    <a
      href={`#${target}`}
      className="absolute bottom-6 left-1/2 hidden h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-white/60 text-white transition-colors hover:bg-white hover:text-espresso md:flex"
      aria-label="Scroll to collections"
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
