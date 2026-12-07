import type { Collection } from "@/lib/commerce/types";

export const COLLECTIONS: Collection[] = [
  {
    handle: "all",
    title: "The Collection",
    eyebrow: "Shop all",
    description: "Premium denim and matching sets, designed to be worn beyond seasons.",
    longDescription:
      "Every BAGDATLI piece begins with proportion. Clean lines, considered fabrics and restrained details — essentials that work together and stay relevant year after year. Explore the full collection of premium men's jeans and matching sets.",
    image: { src: "/images/campaign/collection-all.webp", alt: "BAGDATLI still life: a hanging set and folded denim in an arched plaster niche, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Shop All — Premium Menswear & Quiet Luxury Essentials",
      description:
        "Shop BAGDATLI: premium men's jeans and matching sets with timeless silhouettes. Quiet luxury menswear, designed in Europe and shipped internationally.",
    },
    rule: {},
  },
  {
    handle: "denim",
    title: "The Denim Collection",
    eyebrow: "Jeans",
    description: "Timeless silhouettes. Refined everyday essentials.",
    longDescription:
      "From a precise slim leg to a fluid wide leg and a pressed, trouser-cut tailored jean — BAGDATLI denim is defined by clean proportions, tonal or tobacco stitching, aged hardware and a debossed leather patch. Premium men's jeans designed to be worn for years, not seasons.",
    image: { src: "/images/campaign/collection-denim.webp", alt: "Folded BAGDATLI jeans in several washes stacked on a travertine plinth in raking sunlight, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Premium Men's Jeans — The Denim Collection",
      description:
        "Premium men's jeans in straight, slim, relaxed, wide leg and tailored cuts. Old money denim with refined details by BAGDATLI.",
    },
    rule: { collection: "denim" },
  },
  {
    handle: "sets",
    title: "The Art of Effortless Dressing",
    eyebrow: "Matching sets",
    description: "Considered matching pieces designed for everyday elegance.",
    longDescription:
      "Hoodies and joggers in heavyweight brushed cotton, a knitted polo set, a camp-collar cotton set and a refined track set. BAGDATLI matching sets bring the discipline of tailoring to comfortable clothing: quiet colours, clean lines, no logos shouting for attention.",
    image: { src: "/images/campaign/collection-sets.webp", alt: "A BAGDATLI set hanging in an arched niche beside folded knitwear on travertine, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Men's Matching Sets & Tracksuits — The Set Collection",
      description:
        "Luxury men's matching sets: zip hoodie & jogger, knit polo set, crewneck set and track set. Minimalist quiet luxury loungewear by BAGDATLI.",
    },
    rule: { collection: "sets" },
  },
  {
    handle: "new-arrivals",
    title: "New Arrivals",
    eyebrow: "Just in",
    description: "The latest pieces from BAGDATLI.",
    longDescription:
      "The newest additions to the BAGDATLI wardrobe — new cuts, new colourways and new sets, released in small, considered drops.",
    image: { src: "/images/campaign/collection-new.webp", alt: "BAGDATLI new arrivals still life in warm afternoon light, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "New Arrivals — Latest Premium Menswear",
      description: "Discover the newest BAGDATLI menswear: premium jeans and matching sets in timeless, understated colours.",
    },
    rule: { isNew: true },
  },
  {
    handle: "signature-denim",
    title: "Signature Denim",
    eyebrow: "Collection",
    description: "The cuts that define BAGDATLI denim.",
    longDescription:
      "Our signature jeans: the essential straight leg, the relaxed fit, the wide leg and the tailored cut — the foundation of a considered wardrobe.",
    image: { src: "/images/campaign/tile-denim.webp", alt: "Model in dark indigo straight-leg jeans and a white shirt against a sunlit limestone wall (AI-generated image)", width: 960, height: 1280 },
    seo: {
      title: "Signature Denim — The Defining BAGDATLI Jeans",
      description: "BAGDATLI signature denim: essential straight, relaxed, wide leg and tailored jeans for men. Timeless premium denim.",
    },
    rule: { handles: ["essential-straight-denim", "signature-relaxed-denim", "premium-wide-leg-denim", "tailored-denim"] },
  },
  {
    handle: "essential-sets",
    title: "Essential Sets",
    eyebrow: "Collection",
    description: "Matching pieces for days that ask for ease.",
    longDescription:
      "Heavyweight fleece, loopback jersey and fine knit — matching sets in quiet colours, designed to be worn together or apart.",
    image: { src: "/images/campaign/tile-sets.webp", alt: "Model in a matching taupe knit polo and trouser set on a sunlit terrace (AI-generated image)", width: 960, height: 1280 },
    seo: {
      title: "Essential Sets — Men's Matching Sets",
      description: "BAGDATLI essential sets: zip hoodie and jogger, hoodie set, crewneck set and knit polo set in timeless colours.",
    },
    rule: { handles: ["signature-essential-set", "everyday-premium-set", "relaxed-luxury-set", "heritage-knit-set"] },
  },
  {
    handle: "everyday-luxury",
    title: "Everyday Luxury",
    eyebrow: "Collection",
    description: "Refined pieces for every day of the week.",
    longDescription:
      "A curated edit of BAGDATLI essentials that move effortlessly from weekday to weekend: tailored denim, a crisp cotton set, a knitted polo and the signature track set.",
    image: { src: "/images/campaign/hero-desktop.webp", alt: "Model in ecru wide-leg jeans and a cream knit polo walking through a sunlit colonnade (AI-generated image)", width: 1536, height: 864 },
    seo: {
      title: "Everyday Luxury — Refined Men's Essentials",
      description: "Everyday luxury menswear by BAGDATLI: tailored denim, knitted polo set, cotton set and track set.",
    },
    rule: { handles: ["tailored-denim", "classic-slim-denim", "minimalist-cotton-set", "heritage-knit-set", "signature-track-set", "vintage-wash-denim"] },
  },
];
