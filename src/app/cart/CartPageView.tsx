"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { fetchLiveLines, useBag } from "@/components/store/store";
import { BagFooter, BagLines, FreeShippingBar } from "@/components/cart/BagContents";
import { CountrySelector } from "@/components/layout/CountrySelector";

export function CartPageView() {
  const { lines, sync } = useBag();
  // Refresh prices and stock from the store when the bag page opens.
  // (Runs once, as soon as the saved bag has loaded.)
  const synced = useRef(false);
  useEffect(() => {
    if (synced.current || !lines.length) return;
    synced.current = true;
    fetchLiveLines(lines.map((l) => l.variantId)).then((live) => live && sync(live));
  }, [lines, sync]);
  if (!lines.length) {
    return (
      <div className="stagger-in max-w-md">
        <p className="text-[15px] text-muted">Your bag is empty.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/collections/denim" className="btn btn-primary">Shop jeans</Link>
          <Link href="/collections/sets" className="btn btn-outline">Shop sets</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-14 md:grid-cols-[minmax(0,1fr)_380px] md:gap-20">
      <div>
        <FreeShippingBar />
        <div className="mt-6 border-t border-line">
          <BagLines />
        </div>
      </div>
      <aside className="md:sticky md:top-[calc(var(--header-h)+2rem)] md:self-start" aria-label="Order summary">
        <div className="bg-mist p-7">
          <h2 className="label mb-6">Order summary</h2>
          <div className="mb-6"><CountrySelector /></div>
          <BagFooter />
        </div>
      </aside>
    </div>
  );
}
