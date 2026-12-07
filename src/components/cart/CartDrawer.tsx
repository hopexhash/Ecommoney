"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fetchLiveLines, useBag, useUI } from "@/components/store/store";
import { CloseIcon } from "@/components/ui/Icons";
import { BagFooter, BagLines, FreeShippingBar } from "./BagContents";

export function CartDrawer() {
  const { bagOpen, closeBag } = useUI();
  const { lines, count, sync } = useBag();
  const panel = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState("");

  // Each time the bag opens, refresh prices and stock from the store.
  useEffect(() => {
    if (!bagOpen || !lines.length) return;
    let cancelled = false;
    fetchLiveLines(lines.map((l) => l.variantId)).then((live) => {
      if (cancelled || !live) return;
      const removed = sync(live);
      setNotice(removed ? `${removed === 1 ? "An item in your bag has" : "Some items in your bag have"} sold out and ${removed === 1 ? "was" : "were"} removed.` : "");
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagOpen]);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (bagOpen) {
      lastFocus.current = document.activeElement as HTMLElement;
      setTimeout(() => panel.current?.querySelector<HTMLElement>("button")?.focus(), 80);
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBag();
      if (e.key === "Tab" && bagOpen && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a,button:not(:disabled),select,input");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bagOpen, closeBag]);

  return (
    <div className={`fixed inset-0 z-[60] ${bagOpen ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!bagOpen} inert={!bagOpen}>
      <div className={`absolute inset-0 bg-ink/35 transition-opacity duration-500 ${bagOpen ? "opacity-100" : "opacity-0"}`} onClick={closeBag} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-white transition-[transform,translate,box-shadow] duration-700 ease-[var(--ease-drawer)] ${
          bagOpen ? "translate-x-0 shadow-[0_0_80px_rgba(21,21,21,0.18)]" : "translate-x-full shadow-none"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id="bag-title" className="label">
            Your Bag <span className="text-muted" suppressHydrationWarning>({count})</span>
          </h2>
          <button type="button" className="-mr-2 p-2" aria-label="Close bag" onClick={closeBag}>
            <CloseIcon />
          </button>
        </div>
        {notice && (
          <p role="status" className="enter border-b border-line bg-mist px-6 py-3 text-[12.5px] text-muted">
            {notice}
          </p>
        )}
        {lines.length ? (
          <>
            <div className="border-b border-line px-6 py-4">
              <FreeShippingBar />
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              <BagLines compact />
            </div>
            <div className="border-t border-line px-6 py-6">
              <BagFooter />
              <Link href="/cart" onClick={closeBag} className="label link-underline mt-5 block text-center">
                View full bag
              </Link>
            </div>
          </>
        ) : (
          <div className="stagger-in flex flex-1 flex-col items-center justify-center px-10 text-center">
            <p className="heading text-[18px]">Your bag is empty.</p>
            <p className="mt-3 text-[14px] text-muted">Begin with the essentials.</p>
            <div className="mt-8 flex w-full flex-col gap-3">
              <Link href="/collections/denim" onClick={closeBag} className="btn btn-primary">Shop Jeans</Link>
              <Link href="/collections/sets" onClick={closeBag} className="btn btn-outline">Shop Sets</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
