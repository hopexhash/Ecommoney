"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ProductSummary } from "@/lib/commerce";
import { Wordmark } from "@/components/brand/Wordmark";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon, ChevronDown, ArrowRight } from "@/components/ui/Icons";
import { useBag, useUI } from "@/components/store/store";
import { SearchOverlay } from "./SearchOverlay";
import { CountrySelector } from "./CountrySelector";

const NAV = [
  { href: "/collections/new-arrivals", label: "New Arrivals" },
  { href: "/collections/denim", label: "Jeans" },
  { href: "/collections/sets", label: "Sets" },
  { href: "/about", label: "Our Story" },
];

export function Header({ products, announcement }: { products: ProductSummary[]; announcement: string }) {
  const pathname = usePathname();
  const overHero = pathname === "/" || pathname === "/about";
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count } = useBag();
  const { openBag, searchOpen, setSearchOpen } = useUI();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 34);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname, setSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const transparent = overHero && !scrolled && !megaOpen && !searchOpen;
  const tone = transparent ? "text-ivory" : "text-espresso";
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160);
  };

  const denim = products.filter((p) => p.collection === "denim");
  const sets = products.filter((p) => p.collection === "sets");

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[transform,color] duration-500 ease-[var(--ease-luxe)] ${tone} ${scrolled ? "-translate-y-[var(--announce-h)]" : ""}`}
        onMouseLeave={scheduleClose}
      >
        <div className="flex h-[var(--announce-h)] items-center justify-center bg-espresso px-4 text-center text-[10.5px] font-medium tracking-[0.18em] text-ivory uppercase">
          <p className="truncate">{announcement}</p>
        </div>
        <div
          className={`transition-[background-color,border-color] duration-500 ease-[var(--ease-luxe)] ${
            transparent ? "border-b border-transparent bg-transparent" : "border-b border-line bg-ivory/95 backdrop-blur-md"
          }`}
        >
        <div className="container-luxe grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center lg:grid-cols-[auto_1fr_auto] lg:gap-12">
          {/* mobile: menu */}
          <div className="flex items-center gap-1 lg:hidden">
            <button type="button" className="-ml-2 p-2" aria-label="Open menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
              <MenuIcon />
            </button>
            <button type="button" className="p-2" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </button>
          </div>

          <div className="justify-self-center lg:justify-self-start">
            <Wordmark />
          </div>

          {/* desktop nav */}
          <nav aria-label="Primary" className="hidden h-full items-center justify-center gap-10 lg:flex">
            <div className="flex h-full items-center" onMouseEnter={openMega}>
              <button
                type="button"
                className="label link-underline flex items-center gap-1.5"
                aria-expanded={megaOpen}
                aria-controls="mega-menu"
                onClick={() => setMegaOpen((v) => !v)}
                onFocus={openMega}
              >
                Shop <ChevronDown size={12} className={`transition-transform duration-500 ${megaOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="label link-underline"
                aria-current={pathname === n.href ? "page" : undefined}
                onMouseEnter={() => setMegaOpen(false)}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-1 md:gap-2">
            <button type="button" className="hidden p-2 lg:inline-flex" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </button>
            <Link href="/account" className="hidden p-2 md:inline-flex" aria-label="Account">
              <UserIcon />
            </Link>
            <button type="button" className="relative -mr-2 p-2" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={openBag}>
              <BagIcon />
              <span
                className={`absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none transition-all duration-500 ${
                  transparent ? "bg-ivory text-espresso" : "bg-espresso text-ivory"
                } ${count ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                aria-hidden="true"
                suppressHydrationWarning
              >
                {count}
              </span>
            </button>
          </div>
        </div>

        </div>
        {/* mega menu */}
        <div
          id="mega-menu"
          className={`absolute inset-x-0 top-full hidden overflow-hidden border-b border-line bg-ivory text-espresso transition-[clip-path,opacity] duration-700 ease-[var(--ease-luxe)] lg:block ${
            megaOpen ? "pointer-events-auto opacity-100 [clip-path:inset(0_0_0_0)]" : "pointer-events-none opacity-0 [clip-path:inset(0_0_100%_0)]"
          }`}
          onMouseEnter={openMega}
          onMouseLeave={scheduleClose}
          inert={!megaOpen}
        >
          <div className="container-luxe grid grid-cols-12 gap-10 py-12">
            <div className="col-span-2">
              <p className="eyebrow mb-6 text-muted">Collections</p>
              <ul className="space-y-3 font-serif text-[22px] font-light">
                <li><Link href="/collections/all" className="link-underline">Shop All</Link></li>
                <li><Link href="/collections/new-arrivals" className="link-underline">New Arrivals</Link></li>
                <li><Link href="/collections/denim" className="link-underline">Jeans</Link></li>
                <li><Link href="/collections/sets" className="link-underline">Sets</Link></li>
              </ul>
            </div>
            <div className="col-span-3">
              <p className="eyebrow mb-6 text-muted">Denim</p>
              <ul className="space-y-2.5 text-[13.5px]">
                {denim.map((p) => (
                  <li key={p.handle}>
                    <Link href={`/products/${p.handle}`} className="link-underline">{p.title.replace("MASAL ", "")}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-3">
              <p className="eyebrow mb-6 text-muted">Sets</p>
              <ul className="space-y-2.5 text-[13.5px]">
                {sets.map((p) => (
                  <li key={p.handle}>
                    <Link href={`/products/${p.handle}`} className="link-underline">{p.title.replace("MASAL ", "")}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-4 grid grid-cols-2 gap-4">
              {[
                { href: "/collections/denim", label: "The Denim Edit", img: denim[0]?.colors[0]?.image },
                { href: "/collections/sets", label: "The Set Edit", img: sets[0]?.colors[0]?.image },
              ].map((t) => (
                <Link key={t.href} href={t.href} className="group block">
                  <div className="img-zoom relative aspect-[4/5] bg-cream">
                    {t.img && <Image src={t.img} alt="" fill sizes="16vw" className="object-cover" />}
                  </div>
                  <p className="label mt-3 flex items-center gap-2">
                    {t.label} <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${mobileOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMobileOpen(false)} />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-[min(92vw,420px)] flex-col bg-ivory transition-transform duration-700 ease-[var(--ease-drawer)] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[var(--header-h)] items-center justify-between px-6">
            <Wordmark size="sm" />
            <button type="button" className="-mr-2 p-2" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 pb-10 pt-6">
            <ul className="space-y-1 font-serif text-[34px] font-light leading-tight">
              {[{ href: "/collections/all", label: "Shop All" }, ...NAV, { href: "/journal", label: "Journal" }].map((n, i) => (
                <li
                  key={n.href}
                  className="transition-all duration-700 ease-[var(--ease-luxe)]"
                  style={{ transitionDelay: mobileOpen ? `${120 + i * 50}ms` : "0ms", opacity: mobileOpen ? 1 : 0, transform: mobileOpen ? "none" : "translateX(-12px)" }}
                >
                  <Link href={n.href} className="block py-1.5">{n.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-10 border-t border-line pt-8">
              <p className="eyebrow mb-4 text-muted">Denim</p>
              <ul className="mb-8 space-y-2 text-[14px]">
                {denim.map((p) => (
                  <li key={p.handle}><Link href={`/products/${p.handle}`}>{p.title.replace("MASAL ", "")}</Link></li>
                ))}
              </ul>
              <p className="eyebrow mb-4 text-muted">Sets</p>
              <ul className="space-y-2 text-[14px]">
                {sets.map((p) => (
                  <li key={p.handle}><Link href={`/products/${p.handle}`}>{p.title.replace("MASAL ", "")}</Link></li>
                ))}
              </ul>
            </div>
          </nav>
          <div className="space-y-4 border-t border-line px-6 py-6">
            <Link href="/account" className="label flex items-center gap-3"><UserIcon size={18} /> Account</Link>
            <CountrySelector compact />
          </div>
        </div>
      </div>

      <SearchOverlay products={products} />
    </>
  );
}
