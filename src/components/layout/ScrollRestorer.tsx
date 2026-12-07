"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const KEY = "bagdatli:scroll";
const here = () => location.pathname + location.search;
const read = (): Record<string, number> => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
};

// While a navigation or a restore is under way, scroll events belong to the
// transition, not to the visitor, and are not recorded.
let restoring = false;
let navigating = false;
const save = (url: string, y: number) => {
  const all = read();
  all[url] = y;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
};

/** Scrolls back to `target`, re-applying while the page settles. */
function restore(target: number) {
  restoring = true;
  // Re-apply over the first moments: the router and late-arriving content
  // (images, streamed sections) can still move the page while it settles.
  // Stops early if the visitor scrolls themselves.
  const stop = () => {
    restoring = false;
    timers.forEach(clearTimeout);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  const apply = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, Math.min(target, Math.max(0, max)));
  };
  const timers = [0, 50, 120, 250, 450, 700, 1000].map((ms) => window.setTimeout(apply, ms));
  timers.push(window.setTimeout(stop, 1100));
}

/**
 * Back / forward scroll restoration. The browser restores the old position the
 * moment the URL changes, before the previous page has re-rendered, so long
 * pages came back cut short. Positions are remembered per URL and re-applied
 * from the back/forward event once the page is back. Link navigations are
 * left to Next.js (top of page).
 */
export function ScrollRestorer() {
  const pathname = usePathname();
  const search = useSearchParams();
  const url = pathname + (search.size ? `?${search}` : "");

  useEffect(() => {
    if (!("scrollRestoration" in history)) return;
    history.scrollRestoration = "manual";
    // A page reload keeps its position too (as the browser would).
    if ((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload") {
      const y = read()[here()];
      if (y) restore(y);
    }
    let frame = 0;
    let last: [string, number] | null = null;
    const onScroll = () => {
      if (restoring || navigating) return;
      last = [here(), window.scrollY];
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (last) save(last[0], last[1]);
        });
    };
    // Record the exact position when a link is followed, before Next.js
    // scrolls the next page to the top.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || e.defaultPrevented) return;
      save(here(), window.scrollY);
      navigating = true;
    };
    // Next.js re-renders the previous page during its own popstate handling,
    // so restore from here rather than waiting for a route change.
    const onPop = () => {
      const target = read()[here()] ?? 0;
      requestAnimationFrame(() => restore(target));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    // The new page is committed: let the visitor's scrolling be recorded again.
    const t = setTimeout(() => (navigating = false), 400);
    return () => clearTimeout(t);
  }, [url]);

  return null;
}
