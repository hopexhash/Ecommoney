"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import type { CardProduct } from "@/lib/commerce/card";
import { COLOR_FAMILIES, applyFilters, familyOf, parseFilters, preferredColor, serializeFilters, type FilterState, type SortKey } from "@/lib/commerce/filters";
import { ProductCard } from "@/components/product/ProductCard";
import type { CollectionMedia } from "@/data/collection-media";
import { MediaTile } from "./MediaTile";
import { ChevronDown, CloseIcon } from "@/components/ui/Icons";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
];

/** Reads filters from the URL. Wrap in <Suspense> with <CollectionView> as fallback. */
export function CollectionViewFromParams({ products, media }: { products: CardProduct[]; media?: CollectionMedia[] }) {
  const sp = useSearchParams();
  return <CollectionView products={products} media={media} query={sp.toString()} />;
}

/** Without `query` it renders the default (unfiltered) view — used for prerendering. */
export function CollectionView({ products, media = [], query = "" }: { products: CardProduct[]; media?: CollectionMedia[]; query?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const filters = useMemo(() => parseFilters(new URLSearchParams(query)), [query]);
  const [open, setOpen] = useState(false);

  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  // Editorial tiles only in the default view; while filtering, show products alone.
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
  const showMedia = activeCount === 0 && filters.sort === "featured";

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const clearAll = () => update({ sizes: [], colors: [], inStock: false, min: undefined, max: undefined });
  const panel = (
    <FilterPanel
      families={families}
      waist={waist}
      alpha={alpha}
      filters={filters}
      priceMin={priceMin}
      priceMax={priceMax}
      toggle={toggle}
      update={update}
    />
  );

  return (
    <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-14">
      {/* Desktop filter sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
          <div className="mb-2 flex items-center justify-between border-b border-line pb-4">
            <p className="label md:text-[10.5px]">Filter</p>
            {activeCount > 0 && (
              <button type="button" className="text-[11px] text-muted underline underline-offset-4 hover:text-espresso" onClick={clearAll}>
                Clear all
              </button>
            )}
          </div>
          {panel}
        </div>
      </aside>

      <div>
        {/* Phones and tablets: a two-part Filter | Sort by bar attached under the header. */}
        <div className="sticky top-[var(--header-h)] z-20 -mx-(--gutter) mb-8 grid grid-cols-2 border-b border-line bg-white lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="label flex h-14 items-center justify-center gap-2 border-r border-line text-muted" aria-haspopup="dialog">
            Filter {activeCount > 0 && <span>({activeCount})</span>}
          </button>
          <label className="label relative flex h-14 items-center justify-center gap-2 text-muted">
            Sort by <ChevronDown size={12} />
            <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Sort products">
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Desktop toolbar */}
        <div className="mb-8 hidden border-b border-line lg:block">
          <div className="flex h-14 items-center justify-between gap-4">
            <p className="text-[12px] tracking-[0.06em] text-muted" aria-live="polite">
              {results.length} {results.length === 1 ? "piece" : "pieces"}
            </p>
            <label className="flex items-center gap-2">
              <span className="label md:text-[10.5px]">Sort by</span>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })} className="cursor-pointer bg-transparent text-[12.5px] focus:outline-none" aria-label="Sort products">
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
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
            <button type="button" className="ml-2 text-[12px] text-muted underline underline-offset-4 lg:hidden" onClick={clearAll}>
              Clear all
            </button>
          </div>
        )}

        {results.length ? (
          <>
            <h2 className="sr-only">Products</h2>
            <ul className="stagger-in grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5 md:gap-y-16 lg:gap-x-2 lg:gap-y-12 xl:grid-cols-4">
              {results.map((p, i) => [
                ...(showMedia ? media.filter((m) => m.after === i && i > 0) : []).map((m) => (
                  <li key={m.src} className="col-span-2">
                    <MediaTile media={m} />
                  </li>
                )),
                <li key={p.handle}>
                  <ProductCard
                    product={p}
                    priority={i < 3}
                    initialColor={preferredColor(p, filters)}
                    sizes="(min-width:1280px) 20vw, (min-width:1024px) 26vw, (min-width:768px) 33vw, 50vw"
                    key={`${p.handle}-${preferredColor(p, filters) ?? ""}`}
                  />
                </li>,
              ])}
            </ul>
          </>
        ) : (
          <div className="py-24 text-center">
            <p className="heading text-[20px]">No pieces match your selection.</p>
            <button type="button" className="btn btn-outline mt-8" onClick={clearAll}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* mobile filter drawer */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`} inert={!open} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-ink/35 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          className={`absolute inset-y-0 left-0 flex w-full max-w-[420px] flex-col bg-white transition-transform duration-700 ease-[var(--ease-drawer)] ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-line bg-cream px-6 py-5">
            <h2 className="label md:text-[10.5px]">Filter</h2>
            <button type="button" className="-mr-2 p-2" aria-label="Close filters" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 pb-8">{panel}</div>
          <div className="grid grid-cols-2 gap-3 border-t border-line px-6 py-5">
            <button type="button" className="btn btn-outline" onClick={clearAll}>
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

function FilterSection({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-line" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[12px] font-medium uppercase tracking-[0.14em] md:text-[10.5px] md:tracking-[0.18em] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={11} className="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

function FilterPanel({
  families,
  waist,
  alpha,
  filters,
  priceMin,
  priceMax,
  toggle,
  update,
}: {
  families: { name: string; swatch: string }[];
  waist: string[];
  alpha: string[];
  filters: FilterState;
  priceMin: number;
  priceMax: number;
  toggle: (key: "sizes" | "colors", v: string) => void;
  update: (patch: Partial<FilterState>) => void;
}) {
  return (
    <div>
      <FilterSection title="Colour">
        <ul className="space-y-1">
          {families.map((f) => {
            const on = filters.colors.includes(f.name);
            return (
              <li key={f.name}>
                <button type="button" aria-pressed={on} onClick={() => toggle("colors", f.name)} className={`flex min-h-7 items-center gap-3 py-0.5 text-[12.5px] transition-colors ${on ? "text-espresso" : "text-muted hover:text-espresso"}`}>
                  <span className={`h-3.5 w-3.5 rounded-full border ${on ? "border-espresso ring-1 ring-espresso ring-offset-2" : "border-line-strong"}`} style={{ background: f.swatch }} />
                  {f.name}
                </button>
              </li>
            );
          })}
        </ul>
      </FilterSection>
      {waist.length > 0 && (
        <FilterSection title={alpha.length ? "Waist size" : "Size"}>
          <SizeGrid sizes={waist} selected={filters.sizes} onToggle={(s) => toggle("sizes", s)} />
        </FilterSection>
      )}
      {alpha.length > 0 && (
        <FilterSection title="Size">
          <SizeGrid sizes={alpha} selected={filters.sizes} onToggle={(s) => toggle("sizes", s)} />
        </FilterSection>
      )}
      <FilterSection title="Price (EUR)" open={false}>
        <div className="flex items-center gap-2">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input type="number" inputMode="numeric" min={0} placeholder={`€${priceMin}`} value={filters.min ?? ""} onChange={(e) => update({ min: e.target.value ? Number(e.target.value) : undefined })} className="field min-h-10 px-3 text-[13px]" />
          </label>
          <span className="text-muted">–</span>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input type="number" inputMode="numeric" min={0} placeholder={`€${priceMax}`} value={filters.max ?? ""} onChange={(e) => update({ max: e.target.value ? Number(e.target.value) : undefined })} className="field min-h-10 px-3 text-[13px]" />
          </label>
        </div>
      </FilterSection>
      <FilterSection title="Availability" open={false}>
        <label className="flex cursor-pointer items-center gap-3 text-[12.5px]">
          <input type="checkbox" checked={filters.inStock} onChange={(e) => update({ inStock: e.target.checked })} className="h-4 w-4 accent-espresso" />
          In stock only
        </label>
      </FilterSection>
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
    <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-3">
      {sizes.map((s) => {
        const on = selected.includes(s);
        return (
          <button key={s} type="button" aria-pressed={on} onClick={() => onToggle(s)} className={`h-10 border text-[12px] tabular-nums transition-colors ${on ? "border-espresso bg-espresso text-ivory" : "border-line hover:border-espresso"}`}>
            {s}
          </button>
        );
      })}
    </div>
  );
}
