"use client";

import { convert, formatMoney } from "@/lib/i18n/markets";
import { useMarket } from "@/components/store/store";

/**
 * Displays an EUR amount in the shopper's selected currency.
 * EUR is authoritative; other currencies are indicative conversions.
 */
export function Price({ amount, compareAt, className }: { amount: number; compareAt?: number; className?: string }) {
  const { market } = useMarket();
  const cur = market.currency;
  const f = (v: number) => formatMoney(convert(v, cur), cur);
  return (
    <span className={className}>
      {compareAt && compareAt > amount ? (
        <>
          <span className="sr-only">Sale price </span>
          <span>{f(amount)}</span>{" "}
          <s className="text-muted">
            <span className="sr-only">Regular price </span>
            {f(compareAt)}
          </s>
        </>
      ) : (
        <span suppressHydrationWarning>{f(amount)}</span>
      )}
    </span>
  );
}
