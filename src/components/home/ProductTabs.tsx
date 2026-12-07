"use client";

import { useState } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { ProductRail } from "@/components/product/ProductRail";

/**
 * Centred tabbed product row (e.g. "Bestsellers | New Arrivals") with a
 * "View all" button for the active tab.
 */
export function ProductTabs({ tabs }: { tabs: { id: string; label: string; products: CardProduct[]; href: string; cta: string }[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const tab = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div>
      <div role="tablist" aria-label="Featured products" className="mb-10 flex items-center justify-center gap-8 md:mb-12 md:gap-12">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`heading border-b pb-1.5 text-[clamp(1rem,calc(0.6vw+0.75rem),1.4rem)] tracking-[0.14em] transition-colors duration-300 ${
              t.id === active ? "border-espresso text-espresso" : "border-transparent text-muted hover:text-espresso"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} key={tab.id} className="animate-[panel-in_0.5s_var(--ease-luxe)]">
        <ProductRail products={tab.products} label={tab.label} href={tab.href} cta={tab.cta} fiveUp />
      </div>
    </div>
  );
}
