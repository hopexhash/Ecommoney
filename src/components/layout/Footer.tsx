import Link from "next/link";
import { SITE } from "@/lib/config";
import { Wordmark } from "@/components/brand/Wordmark";
import { InstagramIcon, PinterestIcon, TikTokIcon } from "@/components/ui/Icons";
import { FooterNewsletter } from "./FooterNewsletter";
import { PaymentIcons } from "./PaymentIcons";
import { CountrySelector, CurrencySelector } from "./CountrySelector";
import { Year } from "@/components/ui/Year";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/collections/new-arrivals", label: "New Arrivals" },
      { href: "/collections/denim", label: "Jeans" },
      { href: "/collections/sets", label: "Sets" },
      { href: "/collections/all", label: "All Products" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/faq", label: "FAQ" },
      { href: "/size-guide", label: "Size Guide" },
      { href: "/track-order", label: "Track Order" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/about", label: "Our Story" },
      { href: "/journal", label: "Journal" },
      { href: "/contact", label: "Contact" },
      { href: "/account", label: "Account" },
    ],
  },
];

const SERVICES = [
  { title: "Complimentary shipping", text: "On Dutch orders over €150, EU over €250", href: "/shipping" },
  { title: "30-day returns", text: "Easy returns and exchanges", href: "/returns" },
  { title: "Secure payment", text: "iDEAL, cards, Apple Pay, PayPal", href: "/faq" },
  { title: "Client service", text: "Personal advice on fit and sizing", href: "/contact" },
];

export function Footer() {
  return (
    <footer aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      {/* Service strip */}
      <div className="border-t border-line bg-ivory">
        <ul className="container-luxe grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4 md:py-12">
          {SERVICES.map((s) => (
            <li key={s.title} className="px-2 text-center">
              <Link href={s.href} className="group block">
                <p className="label md:text-[10.5px] text-espresso">{s.title}</p>
                <p className="mt-2 text-[12.5px] text-muted group-hover:text-espresso">{s.text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-cream text-espresso">
        <div className="container-luxe">
          <div className="grid gap-12 py-16 md:py-20 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <FooterNewsletter />
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-6">
              {COLUMNS.map((c) => (
                <div key={c.title}>
                  <p className="eyebrow mb-5 text-muted">{c.title}</p>
                  <ul className="space-y-3 text-[13px]">
                    {c.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className="link-underline">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="flex flex-col items-center gap-6 border-t border-line py-10">
            <Wordmark size="lg" className="text-espresso" />
            <ul className="flex items-center gap-5" aria-label="Social media">
              <li>
                <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="MASAL on Instagram" className="transition-opacity hover:opacity-60">
                  <InstagramIcon size={18} />
                </a>
              </li>
              <li>
                <a href={SITE.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="MASAL on TikTok" className="transition-opacity hover:opacity-60">
                  <TikTokIcon size={18} />
                </a>
              </li>
              <li>
                <a href={SITE.social.pinterest} target="_blank" rel="noopener noreferrer" aria-label="MASAL on Pinterest" className="transition-opacity hover:opacity-60">
                  <PinterestIcon size={18} />
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-6 border-t border-line py-8 text-[12px] text-muted lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <CountrySelector />
              <CurrencySelector />
            </div>
            <PaymentIcons />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>
                © <Year /> MASAL
              </span>
              <Link href="/privacy" className="hover:text-espresso">
                Privacy
              </Link>
              <Link href="/cookies" className="hover:text-espresso">
                Cookies
              </Link>
              <Link href="/terms" className="hover:text-espresso">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
