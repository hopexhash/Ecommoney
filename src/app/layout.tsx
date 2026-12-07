import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "@/lib/config";
import { getProducts, summarize } from "@/lib/commerce";
import { getSiteSettings } from "@/lib/settings";
import { StoreProvider } from "@/components/store/store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { ScrollRestorer } from "@/components/layout/ScrollRestorer";
import { MONOGRAM_RATIO, MONOGRAM_SRC } from "@/components/brand/logo-meta";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { JsonLd, organizationLd, websiteLd } from "@/lib/seo";

// Poppins sets every title: "block" (it is preloaded) so titles first paint in
// Poppins instead of a wider stand-in that visibly shrinks when it swaps.
const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-poppins",
  display: "block",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

// Brand serif (Bodoni Moda): the BAGDATLI wordmark and motto. Not preloaded —
// the logo itself is an image, the serif only sets small motto lines.
const bodoni = localFont({
  src: [{ path: "../fonts/bodoni-moda-latin-wght-normal.woff2", weight: "400 900", style: "normal" }],
  variable: "--font-bodoni",
  display: "swap",
  preload: false,
  fallback: ["Didot", "Georgia", "serif"],
});

const dmSans = localFont({
  src: [{ path: "../fonts/dm-sans-latin-wght-normal.woff2", weight: "100 1000", style: "normal" }],
  variable: "--font-dmsans",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "BAGDATLI — A Legacy of Elegance | Timeless Denim & Matching Sets",
    template: "%s | BAGDATLI",
  },
  description: SITE.description,
  applicationName: "BAGDATLI",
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
    siteName: "BAGDATLI",
    locale: "en_GB",
    url: SITE.url,
    title: "BAGDATLI — A legacy of elegance",
    description: SITE.description,
    images: [{ url: "/images/campaign/og.jpg", width: 1200, height: 630, alt: "BAGDATLI — A legacy of elegance" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, "max-image-preview": "large" } as Metadata["robots"],
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

// First visit in a session: play the branded entrance (html.intro) unless the
// visitor prefers reduced motion or the device asks to save data / is low on
// memory. The class is removed once the sequence has finished.
const INTRO = `(function(){try{var d=document.documentElement,n=navigator,c=n.connection;if(sessionStorage.getItem("bagdatli:intro")||matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&c.saveData)||(n.deviceMemory&&n.deviceMemory<2))return;sessionStorage.setItem("bagdatli:intro","1");d.classList.add("intro");setTimeout(function(){d.classList.remove("intro")},4000)}catch(e){}})()`;

const HERO_LOCK = `(function(){var d=document.documentElement,w=innerWidth;function s(){d.style.setProperty("--hero-vh",innerHeight+"px")}s();addEventListener("resize",function(){if(innerWidth!==w){w=innerWidth;s()}})})()`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [products, settings] = await Promise.all([getProducts(), getSiteSettings()]);
  return (
    <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${poppins.variable} ${bodoni.variable}`}>
      <head>
        <script
          // mark JS availability before paint so reveal animations never hide content without JS
          dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');document.fonts&&document.fonts.ready.then(function(){d.classList.add('fonts')});setTimeout(function(){d.classList.add('fonts')},2500)" }}
        />
        <script
          // Phones: lock the hero height to the viewport measured on load (--hero-vh).
          // Some mobile browsers change the viewport height while the address bar
          // hides during scrolling, which made the hero image rescale (a visible zoom).
          // Only a width change (rotation) re-measures.
          dangerouslySetInnerHTML={{ __html: HERO_LOCK }}
        />
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
      </head>
      <body>
        {/* First-visit splash (shown only while html.intro is set). */}
        <div className="intro-splash" aria-hidden="true">
          <span
            className="mono block h-[56px] md:h-[72px]"
            style={{ aspectRatio: String(MONOGRAM_RATIO), backgroundColor: "currentColor", WebkitMaskImage: `url(${MONOGRAM_SRC})`, maskImage: `url(${MONOGRAM_SRC})`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" }}
          />
          <span className="rule" />
        </div>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-espresso focus:px-4 focus:py-3 focus:text-ivory">
          Skip to content
        </a>
        <StoreProvider>
          <SiteChrome>
            <Header products={products.map(summarize)} announcement={settings.announcement} />
          </SiteChrome>
          <main id="main">{children}</main>
          <Suspense fallback={null}>
            <ScrollRestorer />
          </Suspense>
          <SiteChrome>
            <Footer />
            <CartDrawer />
          </SiteChrome>
        </StoreProvider>
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
