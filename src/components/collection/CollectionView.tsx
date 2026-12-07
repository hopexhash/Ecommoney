"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { COLOR_FAMILIES, applyFilters, familyOf, parseFilters, preferredColor, serializeFilters, type FilterState, type SortKey } from "@/lib/commerce/filters";
import { ProductCard } from "@/components/product/ProductCard";
import { CloseIcon, FilterIcon } from "@/components/ui/Icons";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
];

/** Reads filters from the URL. Wrap in <Suspense> with <CollectionView> as fallback. */
export function CollectionViewFromParams({ products }: { products: CardProduct[] }) {
  const sp = useSearchParams();
  return <CollectionView products={products} query={sp.toString()} />;
}

/** Without `query` it renders the default (unfiltered) view — used for prerendering. */
export function CollectionView({ products, query = "" }: { products: CardProduct[]; query?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
  const [open, setOpen] = useState(false);
  const [cols, setCols] = useState<2 | 3 | 4>(3);

  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const allSizes = useMemo(() => {
    const set = new Set(products.flatMap((p) => p.sizes));
    const order = ["XS", "S", "M", "L", "XL", "XXL"];
    return [...set].sort((a, b) => (/^\d+$/.test(a) && /^\d+$/.test(b) ? Number(a) - Number(b) : order.indexOf(a) - order.indexOf(b)));
  }, [products]);
  const waist = allSizes.filter((s) => /^\d+$/.test(s));
  const alpha = allSizes.filter((s) => !/^\d+$/.test(s));
  const families = useMemo(() => COLOR_FAMILIES.filter((f) => products.some((p) => p.colors.some((c) => familyOf(c.slug) === f.name))), [products]);
  const prices = products.map((p) => p.price / 100);
  const priceMin = Math.floor(Math.min(...prices) / 10) * 10;
  const priceMax = Math.ceil(Math.max(...prices) / 10) * 10;

  const update = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    startTransition(() => router.replace(`${pathname}${serializeFilters(next)}`, { scroll: false }));
  };
  const toggle = (key: "sizes" | "colors", v: string) => {
    const cur = filters[key];
    update({ [key]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] } as Partial<FilterState>);
  };
  const activeCount = filters.sizes.length + filters.colors.length + (filters.inStock ? 1 : 0) + (filters.min !== undefined || filters.max !== undefined ? 1 : 0);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const gridCols = cols === 2 ? "lg:grid-cols-2" : cols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <div>
      {/* toolbar */}
      <div className="sticky top-[var(--header-h)] z-20 -mx-[var(--gutter)] mb-8 border-y border-line bg-ivory/95 px-[var(--gutter)] backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-4">
          <button type="button" onClick={() => setOpen(true)} className="label flex items-center gap-2.5" aria-haspopup="dialog">
            <FilterIcon size={18} /> Filter {activeCount > 0 && <span className="text-muted">({activeCount})</span>}
          </button>
          <p className="hidden text-[12.5px] text-muted sm:block" aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
          <div className="flex items-center gap-6">
            <div className="hidden items-center gap-2 lg:flex" role="group" aria-label="Grid density">
              {([2, 3, 4] as const).map((n) => (
                <button key={n} type="button" onClick={() => setCols(n)} aria-pressed={cols === n} aria-label={`${n} columns`} className={`flex h-8 min-w-8 items-center justify-center text-[12px] tabular-nums ${cols === n ? "text-espresso underline underline-offset-4" : "text-muted"}`}>
                  {n}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2">
              <span className="label hidden sm:inline">Sort</span>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} className="cursor-pointer bg-transparent text-[13px] focus:outline-none" aria-label="Sort products">
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* active chips */}
      {activeCount > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {filters.colors.map((c) => (
            <Chip key={c} label={c} onRemove={() => toggle("colors", c)} />
          ))}
          {filters.sizes.map((s) => (
            <Chip key={s} label={`Size ${s}`} onRemove={() => toggle("sizes", s)} />
          ))}
          {filters.inStock && <Chip label="In stock" onRemove={() => update({ inStock: false })} />}
          {(filters.min !== undefined || filters.max !== undefined) && (
            <Chip label={`€${filters.min ?? priceMin}–€${filters.max ?? priceMax}`} onRemove={() => update({ min: undefined, max: undefined })} />
          )}
          <button type="button" className="ml-2 text-[12px] text-muted underline underline-offset-4" onClick={() => update({ sizes: [], colors: [], inStock: false, min: undefined, max: undefined })}>
            Clear all
          </button>
        </div>
      )}

      {results.length ? (
        <>
        <h2 className="sr-only">Products</h2>
        <ul className={`grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 md:gap-y-16 ${gridCols}`}>
          {results.map((p, i) => (
            <li key={p.handle}>
              <ProductCard
                product={p}
                priority={i < 3}
                initialColor={preferredColor(p, filters)}
                sizes={cols === 2 ? "(min-width:1024px) 50vw, 50vw" : cols === 4 ? "(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" : "(min-width:768px) 33vw, 50vw"}
                key={`${p.handle}-${preferredColor(p, filters) ?? ""}`}
              />
            </li>
          ))}
        </ul>
        </>
      ) : (
        <div className="py-24 text-center">
          <p className="font-display text-[32px]">No pieces match your selection.</p>
          <button type="button" className="btn btn-outline mt-8" onClick={() => update({ sizes: [], colors: [], inStock: false, min: undefined, max: undefined })}>
            Clear filters
          </button>
        </div>
      )}

      {/* filter drawer */}
      <div className={`fixed inset-0 z-[60] ${open ? "pointer-events-auto" : "pointer-events-none"}`} inert={!open} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-ink/35 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          className={`absolute inset-y-0 left-0 flex w-full max-w-[420px] flex-col bg-ivory transition-transform duration-700 ease-[var(--ease-drawer)] ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <h2 className="label">Filter</h2>
            <button type="button" className="-mr-2 p-2" aria-label="Close filters" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 space-y-10 overflow-y-auto px-6 py-8">
            <fieldset>
              <legend className="eyebrow mb-4 text-muted">Colour</legend>
              <div className="grid grid-cols-2 gap-2">
                {families.map((f) => {
                  const on = filters.colors.includes(f.name);
                  return (
                    <button key={f.name} type="button" aria-pressed={on} onClick={() => toggle("colors", f.name)} className={`flex items-center gap-3 border px-3 py-2.5 text-[13px] transition-colors ${on ? "border-espresso" : "border-line hover:border-line-strong"}`}>
                      <span className="h-4 w-4 rounded-full border border-line-strong" style={{ background: f.swatch }} />
                      {f.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            {waist.length > 0 && (
              <fieldset>
                <legend className="eyebrow mb-4 text-muted">Waist size</legend>
                <SizeGrid sizes={waist} selected={filters.sizes} onToggle={(s) => toggle("sizes", s)} />
              </fieldset>
            )}
            {alpha.length > 0 && (
              <fieldset>
                <legend className="eyebrow mb-4 text-muted">Size</legend>
                <SizeGrid sizes={alpha} selected={filters.sizes} onToggle={(s) => toggle("sizes", s)} />
              </fieldset>
            )}
            <fieldset>
              <legend className="eyebrow mb-4 text-muted">Price (EUR)</legend>
              <div className="flex items-center gap-3">
                <label className="flex-1">
                  <span className="sr-only">Minimum price</span>
                  <input type="number" inputMode="numeric" min={0} placeholder={`€${priceMin}`} value={filters.min ?? ""} onChange={(e) => update({ min: e.target.value ? Number(e.target.value) : undefined })} className="field" />
                </label>
                <span className="text-muted">–</span>
                <label className="flex-1">
                  <span className="sr-only">Maximum price</span>
                  <input type="number" inputMode="numeric" min={0} placeholder={`€${priceMax}`} value={filters.max ?? ""} onChange={(e) => update({ max: e.target.value ? Number(e.target.value) : undefined })} className="field" />
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow mb-4 text-muted">Availability</legend>
              <label className="flex cursor-pointer items-center gap-3 text-[14px]">
                <input type="checkbox" checked={filters.inStock} onChange={(e) => update({ inStock: e.target.checked })} className="h-4 w-4 accent-espresso" />
                In stock only
              </label>
            </fieldset>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line px-6 py-5">
            <button type="button" className="btn btn-outline" onClick={() => update({ sizes: [], colors: [], inStock: false, min: undefined, max: undefined })}>
              Clear
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
              Show {results.length}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button type="button" onClick={onRemove} className="flex items-center gap-2 border border-line px-3 py-1.5 text-[12px] hover:border-espresso" aria-label={`Remove filter ${label}`}>
      {label} <CloseIcon size={12} />
    </button>
  );
}

function SizeGrid({ sizes, selected, onToggle }: { sizes: string[]; selected: string[]; onToggle: (s: string) => void }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {sizes.map((s) => {
        const on = selected.includes(s);
        return (
          <button key={s} type="button" aria-pressed={on} onClick={() => onToggle(s)} className={`h-11 border text-[13px] transition-colors ${on ? "border-espresso bg-espresso text-ivory" : "border-line hover:border-espresso"}`}>
            {s}
          </button>
        );
      })}
    </div>
  );
}
