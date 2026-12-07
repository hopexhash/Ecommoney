"use client";

import Link from "next/link";
import { useState } from "react";
import { PENDING_CHECKOUT_KEY, fetchLiveLines, useBag, useMarket } from "@/components/store/store";

/**
 * Starts a real checkout session on the configured provider (Shopify Checkout
 * or Stripe Checkout). Never simulates a successful payment.
 */
export function CheckoutButton({ className = "" }: { className?: string }) {
  const { lines, sync } = useBag();
  const { market } = useMarket();
  const [state, setState] = useState<{ loading: boolean; error?: string; preview?: boolean }>({ loading: false });

  async function go() {
    setState({ loading: true });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })), country: market.code }),
      });
      const data = (await res.json()) as { url?: string; cartId?: string; error?: string; refresh?: boolean };
      if (res.ok && data.url) {
        if (data.cartId) localStorage.setItem(PENDING_CHECKOUT_KEY, data.cartId);
        window.location.assign(data.url);
        return;
      }
      if (data.refresh) {
        const live = await fetchLiveLines(lines.map((l) => l.variantId));
        if (live) sync(live);
      }
      setState({ loading: false, error: data.error ?? "Checkout is temporarily unavailable. Please try again.", preview: res.status === 501 });
    } catch {
      setState({ loading: false, error: "We could not reach checkout. Please check your connection and try again." });
    }
  }

  return (
    <div className={className}>
      <button type="button" className="btn btn-primary w-full" disabled={!lines.length || state.loading} onClick={go} aria-busy={state.loading}>
        {state.loading ? "Preparing secure checkout…" : "Proceed to checkout"}
      </button>
      {state.error && (
        <p role="alert" className="mt-3 text-[12.5px] leading-relaxed text-error">
          {state.error}
          {state.preview && (
            <>
              {" "}
              <Link href="/checkout/preview" className="underline underline-offset-4">
                Preview the checkout
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
