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
const save = (url: string, y: number) => {
  const all = read();
  all[url] = y;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
};

// The page currently shown and the visitor's last scroll position on it.
// Updated only by the visitor's own scrolling, never during a navigation or a
// restore, and written to storage only at the moment the page is left.
const cur = { url: "", y: 0 };
let busy = false;

/** Scrolls back to `target`, re-applying while the page settles. */
function restore(target: number) {
  busy = true;
  // The router and late-arriving content (images, streamed sections) can still
  // move the page while it settles. Stops early if the visitor scrolls.
  const stop = () => {
    busy = false;
    cur.y = window.scrollY;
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
 * pages came back cut short. Positions are remembered per URL when a page is
 * left and re-applied from the back/forward event once the page is back. Link
 * navigations are left to Next.js (top of page).
 */
export function ScrollRestorer() {
  const pathname = usePathname();
  const search = useSearchParams();
  const url = pathname + (search.size ? `?${search}` : "");

  useEffect(() => {
    if (!("scrollRestoration" in history)) return;
    history.scrollRestoration = "manual";
    cur.url = here();
    cur.y = window.scrollY;
    // A page reload keeps its position too (as the browser would).
    if ((performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload") {
      const y = read()[here()];
      if (y) restore(y);
    }
    const onScroll = () => {
      if (!busy && here() === cur.url) cur.y = window.scrollY;
    };
    // Leaving through a link: remember the exact position before Next.js
    // scrolls the next page to the top.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || e.defaultPrevented) return;
      // Read the live position: a scroll just before the click may not have
      // reported its scroll event yet.
      save(cur.url, !busy && here() === cur.url ? window.scrollY : cur.y);
      busy = true;
    };
    // Leaving through back / forward: remember the page we left, then restore
    // the one we return to. Next.js re-renders the previous page during its own
    // popstate handling, so this runs from here rather than on a route change.
    const onPop = () => {
      if (cur.url) save(cur.url, cur.y);
      cur.url = here();
      const target = read()[cur.url] ?? 0;
      requestAnimationFrame(() => restore(target));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    // The new page is committed: track the visitor's scrolling on it again.
    const t = setTimeout(() => {
      cur.url = here();
      if (!document.hidden) cur.y = window.scrollY;
      busy = false;
    }, 400);
    return () => clearTimeout(t);
  }, [url]);

  return null;
}
