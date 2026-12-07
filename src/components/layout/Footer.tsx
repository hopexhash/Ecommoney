import Link from "next/link";
import { SITE } from "@/lib/config";
import { Wordmark } from "@/components/brand/Wordmark";
import { InstagramIcon, PinterestIcon, TikTokIcon } from "@/components/ui/Icons";
import { NewsletterForm } from "./NewsletterForm";
import { PaymentIcons } from "./PaymentIcons";
import { CountrySelector } from "./CountrySelector";
import { Year } from "@/components/ui/Year";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/collections/all", label: "Shop All" },
      { href: "/collections/new-arrivals", label: "New Arrivals" },
      { href: "/collections/denim", label: "Jeans" },
      { href: "/collections/sets", label: "Sets" },
    ],
  },
  {
    title: "MASAL",
    links: [
      { href: "/about", label: "About" },
      { href: "/journal", label: "Journal" },
      { href: "/contact", label: "Contact" },
      { href: "/account", label: "Account" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/faq", label: "FAQ" },
      { href: "/size-guide", label: "Size Guide" },
      { href: "/track-order", label: "Track Order" },
    ],
  },
  {
    title: "Information",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookies", label: "Cookies" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-espresso text-ivory" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">Footer</h2>
      <div className="container-luxe">
        <div className="grid gap-14 border-b border-ivory/15 py-16 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-5 text-taupe">Newsletter</p>
            <p className="font-display mb-4 text-[clamp(2.2rem,4vw,3.4rem)]">Join the MASAL World.</p>
            <p className="mb-8 max-w-md text-[14px] leading-relaxed text-ivory/70">
              Early access to new collections, private releases and notes from the journal. No noise.
            </p>
            <div className="max-w-md">
              <NewsletterForm />
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-7 lg:pl-10">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="eyebrow mb-5 text-taupe">{c.title}</p>
                <ul className="space-y-3 text-[13.5px] text-ivory/85">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline hover:text-ivory">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="py-14 md:py-20">
          <Wordmark href={null} size="xl" className="block text-center text-ivory/95" />
          <p className="mt-6 text-center font-serif text-[18px] italic text-ivory/60">Timeless by nature. Refined by design.</p>
        </div>

        <div className="flex flex-col gap-6 border-t border-ivory/15 py-8 text-[12px] text-ivory/60 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-6">
            <CountrySelector tone="light" />
            <ul className="flex items-center gap-4" aria-label="Social media">
              <li><a href={SITE.social.instagram} aria-label="MASAL on Instagram" rel="noopener" target="_blank" className="hover:text-ivory"><InstagramIcon size={18} /></a></li>
              <li><a href={SITE.social.tiktok} aria-label="MASAL on TikTok" rel="noopener" target="_blank" className="hover:text-ivory"><TikTokIcon size={18} /></a></li>
              <li><a href={SITE.social.pinterest} aria-label="MASAL on Pinterest" rel="noopener" target="_blank" className="hover:text-ivory"><PinterestIcon size={18} /></a></li>
            </ul>
          </div>
          <PaymentIcons tone="light" />
          <p>© <Year /> {SITE.legalName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
