import type { Collection } from "@/lib/commerce/types";

export const COLLECTIONS: Collection[] = [
  {
    handle: "all",
    title: "The Collection",
    eyebrow: "Shop all",
    description: "Premium denim and matching sets, designed to be worn beyond seasons.",
    longDescription:
      "Every MASAL piece begins with proportion. Clean lines, considered fabrics and restrained details — essentials that work together and stay relevant year after year. Explore the full collection of premium men's jeans and matching sets.",
    image: { src: "/images/campaign/collection-all.webp", alt: "MASAL still life: a hanging set and folded denim in an arched plaster niche, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Shop All — Premium Menswear & Quiet Luxury Essentials",
      description:
        "Shop MASAL: premium men's jeans and matching sets with timeless silhouettes. Quiet luxury menswear, designed in Europe and shipped internationally.",
    },
    rule: {},
  },
  {
    handle: "denim",
    title: "The Denim Collection",
    eyebrow: "Jeans",
    description: "Six cuts. One standard. Premium denim with understated finishing.",
    longDescription:
      "From a precise slim leg to a fluid wide leg and a pressed, trouser-cut tailored jean — MASAL denim is defined by clean proportions, tonal or tobacco stitching, aged hardware and a debossed leather patch. Premium men's jeans designed to be worn for years, not seasons.",
    image: { src: "/images/campaign/collection-denim.webp", alt: "Folded MASAL jeans in several washes stacked on a travertine plinth in raking sunlight, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Premium Men's Jeans — The Denim Collection",
      description:
        "Premium men's jeans in straight, slim, relaxed, wide leg and tailored cuts. Old money denim with refined details by MASAL.",
    },
    rule: { collection: "denim" },
  },
  {
    handle: "sets",
    title: "The Set Collection",
    eyebrow: "Matching sets",
    description: "Considered pairs, made to be worn together — or apart.",
    longDescription:
      "Hoodies and joggers in heavyweight brushed cotton, a knitted polo set, a camp-collar cotton set and a refined track set. MASAL matching sets bring the discipline of tailoring to comfortable clothing: quiet colours, clean lines, no logos shouting for attention.",
    image: { src: "/images/campaign/collection-sets.webp", alt: "A MASAL set hanging in an arched niche beside folded knitwear on travertine, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "Men's Matching Sets & Tracksuits — The Set Collection",
      description:
        "Luxury men's matching sets: zip hoodie & jogger, knit polo set, crewneck set and track set. Minimalist quiet luxury loungewear by MASAL.",
    },
    rule: { collection: "sets" },
  },
  {
    handle: "new-arrivals",
    title: "New Arrivals",
    eyebrow: "Just in",
    description: "The latest pieces from the MASAL atelier.",
    longDescription:
      "The newest additions to the MASAL wardrobe — new cuts, new colourways and new sets, released in small, considered drops.",
    image: { src: "/images/campaign/collection-new.webp", alt: "MASAL new arrivals still life in warm afternoon light, 3D render", width: 2400, height: 1100 },
    seo: {
      title: "New Arrivals — Latest Premium Menswear",
      description: "Discover the newest MASAL menswear: premium jeans and matching sets in timeless, understated colours.",
    },
    rule: { isNew: true },
  },
];
