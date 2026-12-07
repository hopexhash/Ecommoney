import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "@/lib/config";
import { getProducts, summarize } from "@/lib/commerce";
import { getDictionary } from "@/lib/i18n/config";
import { StoreProvider } from "@/components/store/store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { JsonLd, organizationLd, websiteLd } from "@/lib/seo";

const cormorant = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-cormorant",
  display: "swap",
  // Not preloaded: four faces would compete with the hero image. Headlines
  // fade in after a short delay, by which time the font has arrived.
  preload: false,
  fallback: ["Georgia", "serif"],
});

const manrope = localFont({
  src: [{ path: "../fonts/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-manrope",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const bodoni = localFont({
  src: [{ path: "../fonts/bodoni-moda-latin-500-normal.woff2", weight: "500", style: "normal" }],
  variable: "--font-bodoni",
  display: "swap",
  preload: true,
  fallback: ["Didot", "Georgia", "serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "MASAL — Premium Menswear | Quiet Luxury Denim & Matching Sets",
    template: "%s | MASAL",
  },
  description: SITE.description,
  applicationName: "MASAL",
  keywords: [
    "premium men's jeans",
    "old money clothing men",
    "luxury men's clothing",
    "men's matching sets",
    "premium denim",
    "quiet luxury menswear",
    "minimalist men's fashion",
    "European menswear",
  ],
  openGraph: {
    type: "website",
    siteName: "MASAL",
    locale: "en_GB",
    url: SITE.url,
    title: "MASAL — Timeless by nature. Refined by design.",
    description: SITE.description,
    images: [{ url: "/images/campaign/og.jpg", width: 1200, height: 630, alt: "MASAL — premium menswear" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large" } as Metadata["robots"],
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#F5F2EB",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();
  const t = getDictionary();
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} ${bodoni.variable}`}>
      <head>
        <script
          // mark JS availability before paint so reveal animations never hide content without JS
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-espresso focus:px-4 focus:py-3 focus:text-ivory">
          Skip to content
        </a>
        <StoreProvider>
          <Header products={products.map(summarize)} announcement={t.announcement} />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
        </StoreProvider>
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
