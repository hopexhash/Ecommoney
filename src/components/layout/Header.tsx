"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ProductSummary } from "@/lib/commerce";
import { HeaderWordmark, Logo } from "@/components/brand/Wordmark";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon, ChevronDown, PlusIcon, MinusIcon } from "@/components/ui/Icons";
import { useBag, useUI } from "@/components/store/store";
import { SearchOverlay } from "./SearchOverlay";
import { AnnouncementRotator } from "./AnnouncementRotator";
import { CountrySelector } from "./CountrySelector";

type Panel = "men" | "collections" | null;

const CLOTHING = [
  { href: "/collections/all", label: "All Clothing" },
  { href: "/collections/denim", label: "Jeans" },
  { href: "/collections/sets", label: "Matching Sets" },
  { href: "/collections/new-arrivals", label: "New Arrivals" },
];
const COLLECTIONS = [
  { href: "/collections/signature-denim", label: "Signature Denim", image: "/images/campaign/tile-denim.webp", alt: "Model in dark indigo jeans and a white shirt (AI-generated image)" },
  { href: "/collections/essential-sets", label: "Essential Sets", image: "/images/campaign/tile-sets.webp", alt: "Model in a matching taupe knit set (AI-generated image)" },
  { href: "/collections/everyday-luxury", label: "Everyday Luxury", image: "/images/campaign/hero-mobile.webp", alt: "Model in ecru jeans and a cream knit polo under a stone archway (AI-generated image)" },
];

// Desktop mega menus: quiet text columns and small captioned images.
const MEN_COLUMNS = [
  { title: "New In", links: [{ href: "/collections/new-arrivals", label: "New Arrivals" }, { href: "/collections/all", label: "All Clothing" }] },
  { title: "Clothing", links: [{ href: "/collections/denim", label: "Jeans" }, { href: "/collections/sets", label: "Matching Sets" }, { href: "/collections/all", label: "View All" }] },
  { title: "Collections", links: COLLECTIONS.map(({ href, label }) => ({ href, label })) },
];
const MEN_FEATURE = { href: "/collections/new-arrivals", image: "/images/campaign/hero-mobile.webp", alt: COLLECTIONS[2].alt, title: "New Collection", caption: "Discover" };
const COLLECTION_COLUMNS = [
  { title: "Collections", links: [...COLLECTIONS.map(({ href, label }) => ({ href, label })), { href: "/collections/all", label: "View All" }] },
  { title: "Discover", links: [{ href: "/about", label: "Our Story" }, { href: "/journal", label: "Journal" }] },
];
const COLLECTION_FEATURES = [
  { href: "/collections/denim", image: COLLECTIONS[0].image, alt: COLLECTIONS[0].alt, title: "The Denim Collection", caption: "Discover" },
  { href: "/collections/sets", image: COLLECTIONS[1].image, alt: COLLECTIONS[1].alt, title: "The Set Collection", caption: "Discover" },
];

function MenuColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div className="min-w-[120px]">
      <p className="eyebrow mb-6 text-espresso">{title}</p>
      <ul className="space-y-3.5">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="text-[13px] tracking-[0.03em] text-muted transition-colors duration-300 hover:text-espresso">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MenuImage({ href, image, alt, title, caption, className, aspect }: { href: string; image: string; alt: string; title: string; caption: string; className: string; aspect: string }) {
  return (
    <Link href={href} className={`group block shrink-0 text-center ${className}`}>
      <div className={`img-zoom relative bg-tile ${aspect}`}>
        <Image src={image} alt={alt} fill sizes="300px" className="object-cover object-[50%_15%]" />
      </div>
      <p className="eyebrow mt-4 text-espresso">{title}</p>
      <p className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-muted transition-colors group-hover:text-espresso">{caption}</p>
    </Link>
  );
}

export function Header({ products, announcement }: { products: ProductSummary[]; announcement: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count } = useBag();
  const { openBag, setSearchOpen } = useUI();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 34);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setPanel(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname, setSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const open = (p: Panel) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel(p), panel ? 0 : 90);
  };
  const close = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPanel(null), 180);
  };

  const navItem = "label relative flex h-full items-center whitespace-nowrap text-[11px] tracking-[0.2em] text-ivory nav-link 3xl:text-[12.5px]";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-espresso transition-transform duration-500 ease-[var(--ease-luxe)] ${scrolled ? "-translate-y-[var(--announce-h)]" : ""}`}
        style={{ viewTransitionName: "site-header" }}
        onMouseLeave={close}
      >
        <div className="flex h-[var(--announce-h)] items-center justify-center bg-white px-4 text-center text-[9.5px] font-medium uppercase tracking-[0.16em] text-espresso md:text-[10.5px] md:tracking-[0.22em]">
          <AnnouncementRotator text={announcement} />
        </div>

        <div className={`border-b bg-espresso text-ivory transition-[border-color,box-shadow] duration-500 ${scrolled || panel ? "border-white/10 shadow-[0_1px_0_rgba(0,0,0,0.08)]" : "border-transparent"}`}>
          <div className="container-luxe grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
            {/* left */}
            <div className="flex h-full items-center" data-intro style={{ "--di": "380ms" } as React.CSSProperties}>
              <div className="flex items-center gap-1 lg:hidden">
                <button type="button" className="-ml-2 p-2" aria-label="Open menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
                  <MenuIcon />
                </button>
                <button type="button" className="p-2" aria-label="Search" onClick={() => setSearchOpen(true)}>
                  <SearchIcon />
                </button>
              </div>
              <nav aria-label="Primary" className="hidden h-full items-center gap-6 font-menu lg:flex xl:gap-10">
                <Link href="/" className={navItem} onMouseEnter={close} aria-current={pathname === "/" ? "page" : undefined}>
                  Home
                </Link>
                <div className="h-full" onMouseEnter={() => open("men")}>
                  <button
                    type="button"
                    className={`${navItem} gap-1.5`}
                    aria-expanded={panel === "men"}
                    aria-controls="panel-men"
                    onClick={() => setPanel(panel === "men" ? null : "men")}
                  >
                    Men <ChevronDown size={11} className={`transition-transform duration-300 ${panel === "men" ? "rotate-180" : ""}`} />
                  </button>
                </div>
                <Link href="/collections/new-arrivals" className={navItem} onMouseEnter={close} aria-current={pathname === "/collections/new-arrivals" ? "page" : undefined}>
                  New Arrivals
                </Link>
                <div className="h-full" onMouseEnter={() => open("collections")}>
                  <button
                    type="button"
                    className={`${navItem} gap-1.5`}
                    aria-expanded={panel === "collections"}
                    aria-controls="panel-collections"
                    onClick={() => setPanel(panel === "collections" ? null : "collections")}
                  >
                    Collections <ChevronDown size={11} className={`transition-transform duration-300 ${panel === "collections" ? "rotate-180" : ""}`} />
                  </button>
                </div>
              </nav>
            </div>

            {/* centre */}
            <div className="flex items-center justify-self-center" onMouseEnter={close} data-intro style={{ "--di": "60ms" } as React.CSSProperties}>
              <HeaderWordmark className="text-ivory" />
            </div>

            {/* right */}
            <div className="flex items-center justify-end gap-1 md:gap-2" onMouseEnter={close} data-intro style={{ "--di": "460ms" } as React.CSSProperties}>
              <button type="button" className="hidden p-2 transition-opacity hover:opacity-60 lg:inline-flex" aria-label="Search" onClick={() => setSearchOpen(true)}>
                <SearchIcon />
              </button>
              <Link href="/account" className="hidden p-2 transition-opacity hover:opacity-60 md:inline-flex" aria-label="Account">
                <UserIcon />
              </Link>
              <button type="button" className="relative -mr-2 p-2 transition-opacity hover:opacity-60" aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`} onClick={openBag}>
                <BagIcon />
                {count > 0 && (
                  <span key={count} className="tick absolute right-0 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-ivory px-1 text-[9.5px] font-medium text-espresso" aria-hidden="true">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mega menus (desktop) */}
        {panel === "men" && (
          <div id="panel-men" className="absolute inset-x-0 top-full hidden border-b border-line bg-white font-menu animate-[panel-in_0.45s_var(--ease-luxe)] lg:block" onMouseEnter={() => open("men")} onMouseLeave={close}>
            <div className="panel-stagger container-luxe flex justify-center gap-16 py-12 xl:gap-24">
              {MEN_COLUMNS.map((c) => (
                <MenuColumn key={c.title} {...c} />
              ))}
              <MenuImage {...MEN_FEATURE} className="w-[230px] xl:w-[250px]" aspect="aspect-[3/4]" />
            </div>
          </div>
        )}
        {panel === "collections" && (
          <div id="panel-collections" className="absolute inset-x-0 top-full hidden border-b border-line bg-white font-menu animate-[panel-in_0.45s_var(--ease-luxe)] lg:block" onMouseEnter={() => open("collections")} onMouseLeave={close}>
            <div className="panel-stagger container-luxe flex justify-center gap-16 py-12 xl:gap-24">
              {COLLECTION_COLUMNS.map((c) => (
                <MenuColumn key={c.title} {...c} />
              ))}
              <div className="flex gap-6">
                {COLLECTION_FEATURES.map((f) => (
                  <MenuImage key={f.href} {...f} className="w-[250px] xl:w-[290px]" aspect="aspect-[4/3]" />
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* overlay behind mega menu */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-30 hidden bg-ink/20 transition-opacity duration-500 lg:block ${panel ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onMouseEnter={close}
        onClick={() => setPanel(null)}
      />

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <SearchOverlay products={products} />
    </>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [section, setSection] = useState<"clothing" | "collections" | null>("clothing");
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
  }, [open]);
  const row = "flex w-full items-center justify-between border-b border-white/10 py-4 text-left text-[12px] font-medium uppercase tracking-[0.2em] text-ivory";
  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <div className={`absolute inset-0 bg-ink/35 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[420px] flex-col bg-espresso text-ivory transition-transform duration-700 ease-[var(--ease-drawer)] ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-white/10 bg-espresso px-5">
          <HeaderWordmark size="sm" className="text-ivory" />
          <button type="button" className="-mr-2 p-2" aria-label="Close menu" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 pb-10 font-menu">
          <button type="button" className={row} aria-expanded={section === "clothing"} onClick={() => setSection(section === "clothing" ? null : "clothing")}>
            Men {section === "clothing" ? <MinusIcon size={14} /> : <PlusIcon size={14} />}
          </button>
          {section === "clothing" && (
            <ul className="border-b border-white/10 py-3">
              {CLOTHING.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-2.5 pl-1 text-[14px] text-ivory" onClick={onClose}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/collections/new-arrivals" className={row} onClick={onClose}>
            New Arrivals
          </Link>
          <button type="button" className={row} aria-expanded={section === "collections"} onClick={() => setSection(section === "collections" ? null : "collections")}>
            Collections {section === "collections" ? <MinusIcon size={14} /> : <PlusIcon size={14} />}
          </button>
          {section === "collections" && (
            <ul className="grid grid-cols-3 gap-2 border-b border-white/10 py-4">
              {COLLECTIONS.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} onClick={onClose} className="block">
                    <div className="relative aspect-[3/4] bg-tile">
                      <Image src={c.image} alt={c.alt} fill sizes="30vw" className="object-cover object-[50%_25%]" />
                    </div>
                    <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.14em] text-ivory">{c.label}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/about" className={row} onClick={onClose}>
            Our Story
          </Link>
          <Link href="/journal" className={row} onClick={onClose}>
            Journal
          </Link>
          <div className="mt-8 space-y-4 text-[13px] text-ivory/70">
            <Link href="/account" className="flex items-center gap-3" onClick={onClose}>
              <UserIcon size={18} /> Account
            </Link>
            <Link href="/contact" className="block" onClick={onClose}>
              Client service
            </Link>
            <CountrySelector tone="light" />
          </div>
        </nav>
        <div className="flex shrink-0 justify-end px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4">
          <Logo mark="monogram" size="sm" title={null} className="text-ivory/80" />
        </div>
      </div>
    </div>
  );
}
