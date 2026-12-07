"use client";

import { MARKETS, RATES } from "@/lib/i18n/markets";
import { useMarket } from "@/components/store/store";
import { GlobeIcon } from "@/components/ui/Icons";

export function CountrySelector({ compact = false, tone = "dark" }: { compact?: boolean; tone?: "dark" | "light" }) {
  const { market, setCountry } = useMarket();
  return (
    <label className={`relative inline-flex items-center gap-2 ${compact ? "label" : "text-[13px]"}`}>
      <GlobeIcon size={16} />
      <span className="sr-only">Country / region and currency</span>
      <select
        value={market.code}
        onChange={(e) => setCountry(e.target.value)}
        className={`cursor-pointer appearance-none bg-transparent pr-5 focus:outline-none ${tone === "light" ? "text-ivory" : ""}`}
        suppressHydrationWarning
      >
        {MARKETS.map((m) => (
          <option key={m.code} value={m.code} className="text-espresso">
            {m.name} ({m.currency})
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-0" width="9" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
        <path stroke="currentColor" d="m1 1 4 4 4-4" />
      </svg>
    </label>
  );
}

/** Display currency (prices shown as indicative conversions; checkout charges EUR). */
export function CurrencySelector({ className = "" }: { className?: string }) {
  const { market, setCurrency } = useMarket();
  return (
    <label className={`relative inline-flex items-center gap-2 text-[13px] ${className}`}>
      <span className="sr-only">Display currency</span>
      <select
        value={market.currency}
        onChange={(e) => setCurrency(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-5 focus:outline-none"
        suppressHydrationWarning
      >
        {Object.keys(RATES).map((c) => (
          <option key={c} value={c} className="text-espresso">
            {c}
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-0" width="9" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
        <path stroke="currentColor" d="m1 1 4 4 4-4" />
      </svg>
    </label>
  );
}
