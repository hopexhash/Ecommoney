"use client";

/**
 * Client store: shopping bag + market (country/currency) + UI state.
 * Bag and market persist in localStorage; market is mirrored to a cookie so
 * the server can pass the buyer's country to checkout.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { marketFor, type Market } from "@/lib/i18n/markets";

export interface BagLine {
  variantId: string;
  handle: string;
  title: string;
  color: string;
  colorName: string;
  size: string;
  price: number; // EUR minor units at time of adding (display only; checkout re-prices server-side)
  image: string;
  quantity: number;
  maxQuantity: number;
}

export interface LiveLine {
  id: string;
  exists: boolean;
  available?: boolean;
  quantityAvailable?: number;
  price?: number;
  compareAt?: number;
}

/** Fetches live price and stock for the given variant IDs. */
export async function fetchLiveLines(ids: string[]): Promise<LiveLine[] | null> {
  if (!ids.length) return [];
  try {
    const res = await fetch("/api/cart/validate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
    if (!res.ok) return null;
    return ((await res.json()) as { lines: LiveLine[] }).lines;
  } catch {
    return null;
  }
}

export const PENDING_CHECKOUT_KEY = "bagdatli:checkout-cart";

interface State {
  lines: BagLine[];
  country: string;
  /** Optional display-currency override (checkout is always charged in EUR). */
  currency?: string;
}

const KEY = "bagdatli:store:v1";
let state: State = { lines: [], country: "NL" };
let hydrated = false;
const listeners = new Set<() => void>();

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<State>;
      state = { lines: Array.isArray(parsed.lines) ? parsed.lines : [], country: parsed.country ?? "NL", currency: typeof parsed.currency === "string" ? parsed.currency : undefined };
    } else {
      const cookie = document.cookie.match(/(?:^|; )bagdatli_country=([A-Z]{2})/)?.[1];
      if (cookie) state = { ...state, country: cookie };
    }
  } catch {}
}

function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    document.cookie = `bagdatli_country=${state.country}; path=/; max-age=31536000; samesite=lax`;
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && e.newValue) {
      try {
        state = JSON.parse(e.newValue);
        listeners.forEach((fn) => fn());
      } catch {}
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const SERVER_STATE: State = { lines: [], country: "NL" };

export function useStoreState(): State {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return state;
    },
    () => SERVER_STATE,
  );
}

interface UI {
  bagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  lastAdded: BagLine | null;
}

const UIContext = createContext<UI | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<BagLine | null>(null);
  useEffect(() => {
    const onAdd = (e: Event) => {
      setLastAdded((e as CustomEvent<BagLine>).detail);
      setBagOpen(true);
    };
    window.addEventListener("bagdatli:added", onAdd);
    // Back from Shopify checkout: once the checkout cart is completed Shopify no
    // longer returns it, so the order went through and the bag is emptied.
    const pending = localStorage.getItem(PENDING_CHECKOUT_KEY);
    if (pending) {
      fetch(`/api/cart/status?id=${encodeURIComponent(pending)}`)
        .then((r) => r.json())
        .then((d: { open?: boolean }) => {
          if (d.open === false) {
            localStorage.removeItem(PENDING_CHECKOUT_KEY);
            load();
            set({ ...state, lines: [] });
          }
        })
        .catch(() => {});
    }
    return () => window.removeEventListener("bagdatli:added", onAdd);
  }, []);
  const value = useMemo<UI>(
    () => ({ bagOpen, openBag: () => setBagOpen(true), closeBag: () => setBagOpen(false), searchOpen, setSearchOpen, lastAdded }),
    [bagOpen, searchOpen, lastAdded],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <StoreProvider>");
  return ctx;
}

export function useBag() {
  const s = useStoreState();
  const add = useCallback((line: Omit<BagLine, "quantity">, quantity = 1, open = true) => {
    load();
    const existing = state.lines.find((l) => l.variantId === line.variantId);
    const lines = existing
      ? state.lines.map((l) => (l.variantId === line.variantId ? { ...l, quantity: Math.min(l.maxQuantity, l.quantity + quantity) } : l))
      : [...state.lines, { ...line, quantity: Math.min(line.maxQuantity, quantity) }];
    set({ ...state, lines });
    if (open) window.dispatchEvent(new CustomEvent("bagdatli:added", { detail: { ...line, quantity } }));
  }, []);
  const update = useCallback((variantId: string, quantity: number) => {
    load();
    const lines =
      quantity <= 0
        ? state.lines.filter((l) => l.variantId !== variantId)
        : state.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(l.maxQuantity, quantity) } : l));
    set({ ...state, lines });
  }, []);
  const remove = useCallback((variantId: string) => update(variantId, 0), [update]);
  /** Applies live store data: current prices, stock limits; drops lines that no longer exist or are sold out. */
  const sync = useCallback((live: LiveLine[]) => {
    load();
    const byId = new Map(live.map((l) => [l.id, l]));
    let removed = 0;
    const lines = state.lines.flatMap((l) => {
      const v = byId.get(l.variantId);
      if (!v) return [l];
      if (!v.exists || !v.available || !v.quantityAvailable) {
        removed++;
        return [];
      }
      const maxQuantity = Math.max(1, Math.min(10, v.quantityAvailable ?? l.maxQuantity));
      return [{ ...l, price: v.price ?? l.price, maxQuantity, quantity: Math.min(l.quantity, maxQuantity) }];
    });
    set({ ...state, lines });
    return removed;
  }, []);
  const clear = useCallback(() => set({ ...state, lines: [] }), []);
  const count = s.lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = s.lines.reduce((n, l) => n + l.price * l.quantity, 0);
  return { lines: s.lines, count, subtotal, add, update, remove, clear, sync };
}

export function useMarket(): { market: Market; setCountry: (code: string) => void; setCurrency: (currency: string | undefined) => void } {
  const s = useStoreState();
  const setCountry = useCallback((code: string) => {
    load();
    // Choosing a country resets the currency to that country's default.
    set({ ...state, country: code, currency: undefined });
  }, []);
  const setCurrency = useCallback((currency: string | undefined) => {
    load();
    set({ ...state, currency });
  }, []);
  const base = marketFor(s.country);
  const market = useMemo(() => (s.currency && s.currency !== base.currency ? { ...base, currency: s.currency } : base), [base, s.currency]);
  return { market, setCountry, setCurrency };
}
