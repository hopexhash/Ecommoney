/**
 * BAGDATLI launch catalogue (local source of truth).
 *
 * Used when no commerce backend is configured, and as seed data for
 * `npm run shopify:seed`, which creates these products in Shopify so they can
 * be managed from Shopify Admin from then on.
 *
 * IMPORTANT before launch: prices, compositions, fabric weights and stock
 * levels are launch proposals. Confirm every specification with your
 * manufacturer — the storefront must only state what is true of the product.
 */
import type { Colorway, GarmentSpec } from "@/lib/garments/types";
import type { CollectionHandle } from "@/lib/commerce/types";

export interface RawColor {
  name: string;
  slug: string;
  swatch: string;
  colorway: Colorway;
  /** Optional per-size stock override; default stock otherwise. */
  stock?: Record<string, number>;
}

export interface RawProduct {
  handle: string;
  title: string;
  subtitle: string;
  collection: CollectionHandle;
  price: number; // EUR, incl. VAT
  description: string;
  highlights: string[];
  composition: string;
  fit: string[];
  care: string[];
  colors: RawColor[];
  isNew?: boolean;
  featuredRank: number;
  createdAt: string;
  completeTheLook: string[];
  seo: { title: string; description: string };
  garment: GarmentSpec;
}

export const WAIST_SIZES = ["28", "29", "30", "31", "32", "33", "34", "36", "38"];
export const ALPHA_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const DENIM_CARE = [
  "Wash inside out at 30°C with similar colours",
  "Wash as rarely as possible to preserve the colour",
  "Do not tumble dry — dry flat or hang in shade",
  "Iron inside out on medium heat",
  "Do not bleach",
];

const JERSEY_CARE = [
  "Machine wash cold, inside out, on a gentle cycle",
  "Wash with similar colours; do not use fabric softener",
  "Reshape and dry flat",
  "Do not tumble dry or bleach",
  "Cool iron on the reverse if needed",
];

const KNIT_CARE = [
  "Hand wash cold or use a wool / delicate cycle at 30°C",
  "Dry flat on a towel, away from direct heat",
  "Store folded, never on a hanger",
  "Do not tumble dry or bleach",
];

// Thread and hardware choices are intentionally restrained: tonal or tobacco
// thread, aged brass or gunmetal hardware.
const T_TOBACCO = "#B98A4E";
const T_TONAL_DARK = "#2E3A55";

export const RAW_PRODUCTS: RawProduct[] = [
  // ───────────────────────────── DENIM ─────────────────────────────
  {
    handle: "essential-straight-denim",
    title: "BAGDATLI Essential Straight Denim",
    subtitle: "Straight leg · Mid rise",
    collection: "denim",
    price: 159,
    description:
      "The foundation of the BAGDATLI wardrobe. A clean straight leg with a mid rise and an unhurried line from hip to hem — cut to sit cleanly over loafers and leather sneakers alike. Finished with tonal tobacco stitching, aged brass hardware and a debossed leather patch.",
    highlights: [
      "Straight leg from hip to hem",
      "Mid rise with five-pocket construction",
      "Aged brass button and rivets",
      "Debossed leather back patch",
    ],
    composition: "100% cotton denim, approx. 13 oz. Leather patch: bovine leather.",
    fit: [
      "Regular fit through the seat and thigh, straight from knee to hem",
      "True to size — take your usual waist size",
      "Inside leg: 82 cm (size 32)",
      "Leg opening: 41 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Indigo Rinse",
        slug: "indigo-rinse",
        swatch: "#283247",
        colorway: { base: "#26314A", secondary: "#C9CCD3", thread: T_TOBACCO, hardware: "brass", wash: 0.12 },
      },
      {
        name: "Mid Stone",
        slug: "mid-stone",
        swatch: "#5C7091",
        colorway: { base: "#4E6386", secondary: "#E2E4E8", thread: T_TOBACCO, hardware: "brass", wash: 0.55 },
        stock: { "28": 0, "38": 2 },
      },
      {
        name: "Ecru",
        slug: "ecru",
        swatch: "#E6DFCF",
        colorway: { base: "#E4DCCB", secondary: "#F4F0E6", thread: "#CDBFA5", hardware: "brass", wash: 0.05 },
      },
    ],
    isNew: true,
    featuredRank: 1,
    createdAt: "2026-11-20",
    completeTheLook: ["heritage-knit-set", "minimalist-cotton-set"],
    seo: {
      title: "Essential Straight Denim — Premium Men's Straight Jeans",
      description:
        "Premium men's straight leg jeans in rigid cotton denim with brass hardware and a leather patch. Timeless quiet-luxury denim by BAGDATLI.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "straight" },
  },
  {
    handle: "signature-relaxed-denim",
    title: "BAGDATLI Signature Relaxed Denim",
    subtitle: "Relaxed fit · Gentle taper",
    collection: "denim",
    price: 169,
    description:
      "Ease, considered. A generous seat and thigh that tapers gently below the knee, so the silhouette stays composed while the fit stays comfortable. Our most versatile cut for long days and longer evenings.",
    highlights: [
      "Relaxed seat and thigh, gentle taper",
      "Mid-high rise",
      "Gunmetal hardware",
      "Debossed leather back patch",
    ],
    composition: "100% cotton denim, approx. 12.5 oz. Leather patch: bovine leather.",
    fit: [
      "Relaxed through the seat and thigh, tapered from the knee",
      "True to size — size down for a cleaner fit",
      "Inside leg: 80 cm (size 32)",
      "Leg opening: 39 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Washed Black",
        slug: "washed-black",
        swatch: "#2C2C2E",
        colorway: { base: "#2A2A2D", secondary: "#8E8E92", thread: "#55555A", hardware: "gunmetal", wash: 0.35 },
      },
      {
        name: "Light Vintage",
        slug: "light-vintage",
        swatch: "#8EA2BE",
        colorway: { base: "#7F94B3", secondary: "#EEF0F2", thread: T_TOBACCO, hardware: "brass", wash: 0.75 },
        stock: { "29": 1 },
      },
    ],
    isNew: true,
    featuredRank: 3,
    createdAt: "2026-11-18",
    completeTheLook: ["signature-essential-set", "relaxed-luxury-set"],
    seo: {
      title: "Signature Relaxed Denim — Relaxed Tapered Jeans for Men",
      description:
        "Relaxed tapered men's jeans with a generous thigh and clean taper. Premium denim designed for effortless, understated style.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "relaxed" },
  },
  {
    handle: "classic-slim-denim",
    title: "BAGDATLI Classic Slim Denim",
    subtitle: "Slim fit · Narrow leg",
    collection: "denim",
    price: 149,
    description:
      "A slim, precise line with just enough room through the thigh. Comfort stretch allows the denim to move with you, while a deep indigo dye keeps it dressed — equally at home beneath a navy blazer or a fine merino crewneck.",
    highlights: [
      "Slim through the hip and thigh, narrow leg",
      "Comfort stretch denim",
      "Tonal stitching for a refined finish",
      "Aged brass hardware",
    ],
    composition: "98% cotton, 2% elastane stretch denim, approx. 11.5 oz. Leather patch: bovine leather.",
    fit: [
      "Slim fit with a narrow leg opening",
      "True to size",
      "Inside leg: 82 cm (size 32)",
      "Leg opening: 34 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Deep Indigo",
        slug: "deep-indigo",
        swatch: "#1E2638",
        colorway: { base: "#1D253A", secondary: "#9DA3B2", thread: T_TONAL_DARK, hardware: "brass", wash: 0.05 },
      },
      {
        name: "Charcoal Grey",
        slug: "charcoal-grey",
        swatch: "#4A4A4C",
        colorway: { base: "#4A4A4D", secondary: "#B7B7B9", thread: "#6E6E72", hardware: "gunmetal", wash: 0.3 },
      },
    ],
    featuredRank: 6,
    createdAt: "2026-10-02",
    completeTheLook: ["heritage-knit-set", "signature-track-set"],
    seo: {
      title: "Classic Slim Denim — Premium Slim Fit Jeans for Men",
      description:
        "Premium slim fit men's jeans in deep indigo stretch denim. Refined, minimalist menswear for smart-casual dressing.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "slim" },
  },
  {
    handle: "vintage-wash-denim",
    title: "BAGDATLI Vintage Wash Denim",
    subtitle: "Straight leg · Lived-in wash",
    collection: "denim",
    price: 179,
    description:
      "Character from the first wear. A softened, sun-faded wash with natural fading at the thigh and knee, on our classic straight leg. The kind of denim that looks like it has been in the family for years — in the best way.",
    highlights: [
      "Hand-finished vintage wash effect",
      "Straight leg, mid rise",
      "Softened hand feel",
      "Aged brass hardware",
    ],
    composition: "100% cotton denim, approx. 12 oz. Leather patch: bovine leather.",
    fit: [
      "Regular fit, straight leg",
      "True to size",
      "Inside leg: 82 cm (size 32)",
      "Leg opening: 42 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Vintage Blue",
        slug: "vintage-blue",
        swatch: "#6B82A6",
        colorway: { base: "#5E7499", secondary: "#F0F1F2", thread: T_TOBACCO, hardware: "brass", wash: 0.85 },
      },
      {
        name: "Sun-Faded",
        slug: "sun-faded",
        swatch: "#A9B7C9",
        colorway: { base: "#93A6C0", secondary: "#F6F6F4", thread: "#C79B62", hardware: "brass", wash: 1 },
        stock: { "36": 0, "38": 0 },
      },
    ],
    featuredRank: 5,
    createdAt: "2026-10-15",
    completeTheLook: ["minimalist-cotton-set", "everyday-premium-set"],
    seo: {
      title: "Vintage Wash Denim — Faded Straight Jeans for Men",
      description:
        "Vintage wash straight leg men's jeans with a soft, lived-in fade. Timeless premium denim from BAGDATLI.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "straight" },
  },
  {
    handle: "premium-wide-leg-denim",
    title: "BAGDATLI Premium Wide Leg Denim",
    subtitle: "Wide leg · High rise",
    collection: "denim",
    price: 189,
    description:
      "A confident, fluid wide leg with a high rise, inspired by the relaxed trousers of mid-century Riviera summers. The volume is controlled and deliberate — it drapes rather than billows.",
    highlights: [
      "Wide leg with a full, even drape",
      "High rise",
      "Aged brass hardware",
      "Debossed leather back patch",
    ],
    composition: "100% cotton denim, approx. 12 oz. Leather patch: bovine leather.",
    fit: [
      "Relaxed fit through the hip with a wide, straight leg",
      "True to size",
      "Inside leg: 84 cm (size 32) — designed to break on the shoe",
      "Leg opening: 54 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Ecru",
        slug: "ecru",
        swatch: "#E8E1D2",
        colorway: { base: "#E6DECE", secondary: "#F5F1E8", thread: "#CBBC9F", hardware: "brass", wash: 0.05 },
      },
      {
        name: "Raw Indigo",
        slug: "raw-indigo",
        swatch: "#222B40",
        colorway: { base: "#212A40", secondary: "#A7ACB8", thread: T_TOBACCO, hardware: "brass", wash: 0 },
      },
    ],
    isNew: true,
    featuredRank: 2,
    createdAt: "2026-11-25",
    completeTheLook: ["heritage-knit-set", "minimalist-cotton-set"],
    seo: {
      title: "Premium Wide Leg Denim — Wide Leg Jeans for Men",
      description:
        "High-rise wide leg men's jeans with a fluid drape. Premium European-inspired denim for quiet luxury wardrobes.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "wide" },
  },
  {
    handle: "tailored-denim",
    title: "BAGDATLI Tailored Denim",
    subtitle: "Trouser cut · Pressed crease",
    collection: "denim",
    price: 195,
    description:
      "Where denim meets tailoring. A trouser-inspired cut with a permanent pressed crease and side waist adjusters in place of belt loops. Wear it with a polo and loafers for the most refined pair of jeans you will own.",
    highlights: [
      "Pressed centre crease",
      "Side waist adjusters, no belt loops",
      "Trouser-style straight leg",
      "Horn-effect button",
    ],
    composition: "99% cotton, 1% elastane denim, approx. 11 oz.",
    fit: [
      "Tailored fit with a straight, pressed leg",
      "True to size — adjusters allow fine tuning at the waist",
      "Inside leg: 82 cm (size 32)",
      "Leg opening: 40 cm (size 32)",
    ],
    care: DENIM_CARE,
    colors: [
      {
        name: "Espresso",
        slug: "espresso",
        swatch: "#3E3029",
        colorway: { base: "#3D2F28", secondary: "#9A8778", thread: "#4F3E34", hardware: "horn", wash: 0.1 },
      },
      {
        name: "Indigo",
        slug: "indigo",
        swatch: "#25304A",
        colorway: { base: "#252F48", secondary: "#B5BAC6", thread: T_TONAL_DARK, hardware: "horn", wash: 0.1 },
      },
    ],
    featuredRank: 4,
    createdAt: "2026-11-05",
    completeTheLook: ["heritage-knit-set", "signature-track-set"],
    seo: {
      title: "Tailored Denim — Pressed Crease Trouser Jeans for Men",
      description:
        "Tailored men's jeans with a pressed crease and side adjusters. Old money denim that dresses like a trouser.",
    },
    garment: { type: "jeans", fabric: "denim", leg: "tailored", crease: true, sideAdjusters: true },
  },

  // ───────────────────────────── SETS ─────────────────────────────
  {
    handle: "signature-essential-set",
    title: "BAGDATLI Signature Essential Set",
    subtitle: "Zip hoodie & jogger",
    collection: "sets",
    price: 249,
    description:
      "Our definitive lounge-to-street set. A heavyweight zip hoodie with a structured hood and a matching jogger with ribbed cuffs, both in brushed-back cotton fleece. Designed to be worn together — or apart, with denim.",
    highlights: [
      "Heavyweight brushed-back cotton fleece",
      "Two-way metal zip with tonal pull",
      "Structured double-layer hood",
      "Jogger with ribbed cuffs and side pockets",
    ],
    composition: "Main: 100% cotton fleece, approx. 450 gsm. Rib: 95% cotton, 5% elastane.",
    fit: [
      "Hoodie: relaxed fit with dropped shoulder",
      "Jogger: regular fit, tapered with ribbed cuff",
      "True to size — size up for an oversized look",
      "Model measurements will be added with campaign photography",
    ],
    care: JERSEY_CARE,
    colors: [
      {
        name: "Espresso",
        slug: "espresso",
        swatch: "#3B302A",
        colorway: { base: "#3A2F29", secondary: "#4A3E37", thread: "#3A2F29", hardware: "gunmetal" },
      },
      {
        name: "Oat",
        slug: "oat",
        swatch: "#D8CDB9",
        colorway: { base: "#D6CBB6", secondary: "#E4DBC9", thread: "#C9BDA6", hardware: "silver" },
      },
      {
        name: "Charcoal",
        slug: "charcoal",
        swatch: "#3A3A3B",
        colorway: { base: "#3A3A3C", secondary: "#4B4B4D", thread: "#38383A", hardware: "gunmetal" },
        stock: { XS: 0 },
      },
    ],
    isNew: true,
    featuredRank: 1,
    createdAt: "2026-11-28",
    completeTheLook: ["essential-straight-denim", "signature-relaxed-denim"],
    seo: {
      title: "Signature Essential Set — Men's Zip Hoodie & Jogger Set",
      description:
        "Premium men's matching set: heavyweight zip hoodie and jogger in brushed cotton fleece. Quiet luxury loungewear by BAGDATLI.",
    },
    garment: { type: "set", top: { kind: "zip-hoodie", fabric: "fleece" }, bottom: { kind: "jogger", fabric: "fleece" } },
  },
  {
    handle: "heritage-knit-set",
    title: "BAGDATLI Heritage Knit Set",
    subtitle: "Knit polo & knit trouser",
    collection: "sets",
    price: 289,
    description:
      "Inspired by the relaxed elegance of a long weekend by the coast. A long-sleeve knitted polo with a soft collar and three-button placket, paired with a matching straight knit trouser with a pressed crease and an elasticated back waist.",
    highlights: [
      "Fine-gauge textured knit",
      "Polo collar with three-button placket",
      "Knit trouser with pressed front crease",
      "Elasticated back waist with drawcord",
    ],
    composition: "70% cotton, 30% merino wool fine-gauge knit.",
    fit: [
      "Polo: regular fit, finishes at the hip",
      "Trouser: straight leg with a relaxed waist",
      "True to size",
    ],
    care: KNIT_CARE,
    colors: [
      {
        name: "Cream",
        slug: "cream",
        swatch: "#EAE2D3",
        colorway: { base: "#E9E1D1", secondary: "#D9CFBC", thread: "#E1D8C6", hardware: "horn" },
      },
      {
        name: "Taupe",
        slug: "taupe",
        swatch: "#A99A87",
        colorway: { base: "#A89885", secondary: "#968672", thread: "#A39380", hardware: "horn" },
      },
    ],
    isNew: true,
    featuredRank: 2,
    createdAt: "2026-11-22",
    completeTheLook: ["tailored-denim", "premium-wide-leg-denim"],
    seo: {
      title: "Heritage Knit Set — Men's Knitted Polo & Trouser Set",
      description:
        "Old money knit set for men: long-sleeve knitted polo and matching knit trousers in a cotton-merino blend.",
    },
    garment: { type: "set", top: { kind: "knit-polo", fabric: "knit" }, bottom: { kind: "knit-trouser", fabric: "knit" } },
  },
  {
    handle: "relaxed-luxury-set",
    title: "BAGDATLI Relaxed Luxury Set",
    subtitle: "Crewneck & wide sweatpant",
    collection: "sets",
    price: 239,
    description:
      "Comfort with posture. A boxy crewneck sweatshirt with deep ribbing and a wide, straight sweatpant that falls cleanly to the shoe. Minimal seams, no logos — only proportion and cloth.",
    highlights: [
      "Brushed-back cotton fleece",
      "Boxy crewneck with deep rib trims",
      "Wide straight-leg sweatpant",
      "Hidden side pockets",
    ],
    composition: "Main: 100% cotton fleece, approx. 420 gsm. Rib: 95% cotton, 5% elastane.",
    fit: [
      "Crewneck: boxy, slightly cropped fit",
      "Sweatpant: relaxed, wide straight leg",
      "True to size",
    ],
    care: JERSEY_CARE,
    colors: [
      {
        name: "Stone",
        slug: "stone",
        swatch: "#C4B9A7",
        colorway: { base: "#C2B7A4", secondary: "#D2C8B7", thread: "#B8AC98", hardware: "silver" },
      },
      {
        name: "Soft Black",
        slug: "soft-black",
        swatch: "#1B1B1C",
        colorway: { base: "#1E1E1F", secondary: "#2C2C2D", thread: "#1E1E1F", hardware: "gunmetal" },
      },
    ],
    featuredRank: 3,
    createdAt: "2026-10-20",
    completeTheLook: ["signature-relaxed-denim", "premium-wide-leg-denim"],
    seo: {
      title: "Relaxed Luxury Set — Men's Crewneck & Sweatpant Set",
      description:
        "Minimalist men's matching set: boxy crewneck and wide sweatpant in premium cotton fleece. Understated luxury loungewear.",
    },
    garment: { type: "set", top: { kind: "crewneck", fabric: "fleece" }, bottom: { kind: "sweatpant-wide", fabric: "fleece" } },
  },
  {
    handle: "everyday-premium-set",
    title: "BAGDATLI Everyday Premium Set",
    subtitle: "Hoodie & jogger",
    collection: "sets",
    price: 229,
    description:
      "The everyday uniform, elevated. A pullover hoodie with a kangaroo pocket and flat cotton drawcords, paired with a tapered jogger. Soft against the skin, substantial in the hand.",
    highlights: [
      "Midweight loopback cotton",
      "Kangaroo pocket and flat drawcords",
      "Tapered jogger with ribbed cuffs",
      "Metal-tipped drawcords",
    ],
    composition: "Main: 100% cotton loopback jersey, approx. 380 gsm. Rib: 95% cotton, 5% elastane.",
    fit: ["Hoodie: regular fit", "Jogger: slim tapered fit", "True to size"],
    care: JERSEY_CARE,
    colors: [
      {
        name: "Heather Grey",
        slug: "heather-grey",
        swatch: "#A7A6A3",
        colorway: { base: "#A3A29F", secondary: "#C9C8C4", thread: "#9A9996", hardware: "silver" },
      },
      {
        name: "Midnight",
        slug: "midnight",
        swatch: "#1F2433",
        colorway: { base: "#1F2433", secondary: "#2D3345", thread: "#1F2433", hardware: "gunmetal" },
        stock: { XXL: 0 },
      },
    ],
    featuredRank: 5,
    createdAt: "2026-09-30",
    completeTheLook: ["classic-slim-denim", "vintage-wash-denim"],
    seo: {
      title: "Everyday Premium Set — Men's Hoodie & Jogger Set",
      description:
        "Premium men's hoodie and jogger set in soft loopback cotton. Elevated everyday essentials by BAGDATLI.",
    },
    garment: { type: "set", top: { kind: "hoodie", fabric: "fleece" }, bottom: { kind: "jogger", fabric: "fleece" } },
  },
  {
    handle: "minimalist-cotton-set",
    title: "BAGDATLI Minimalist Cotton Set",
    subtitle: "Camp-collar shirt & drawstring trouser",
    collection: "sets",
    price: 199,
    description:
      "Made for warm days and slow evenings. A camp-collar short-sleeve shirt with a clean front placket, and a relaxed drawstring trouser in the same lightweight cotton. Effortless, breathable, quietly polished.",
    highlights: [
      "Lightweight breathable cotton",
      "Camp collar with tonal buttons",
      "Relaxed drawstring trouser",
      "Slant side pockets",
    ],
    composition: "100% cotton plain weave.",
    fit: ["Shirt: relaxed fit, straight hem", "Trouser: relaxed straight leg", "True to size"],
    care: [
      "Machine wash at 30°C",
      "Hang to dry, reshape while damp",
      "Iron on medium heat",
      "Do not tumble dry or bleach",
    ],
    colors: [
      {
        name: "Ivory",
        slug: "ivory",
        swatch: "#F1ECE1",
        colorway: { base: "#EFE9DD", secondary: "#E2DACB", thread: "#E8E1D3", hardware: "horn" },
      },
      {
        name: "Sand",
        slug: "sand",
        swatch: "#CDBB9C",
        colorway: { base: "#CBB99A", secondary: "#BBA887", thread: "#C3B190", hardware: "horn" },
      },
    ],
    featuredRank: 4,
    createdAt: "2026-11-10",
    completeTheLook: ["essential-straight-denim", "vintage-wash-denim"],
    seo: {
      title: "Minimalist Cotton Set — Men's Camp Collar Shirt & Trouser",
      description:
        "Men's summer matching set: camp-collar cotton shirt and drawstring trousers. Minimalist European menswear.",
    },
    garment: {
      type: "set",
      top: { kind: "camp-shirt", fabric: "cotton" },
      bottom: { kind: "drawstring-trouser", fabric: "cotton" },
    },
  },
  {
    handle: "signature-track-set",
    title: "BAGDATLI Signature Track Set",
    subtitle: "Track jacket & track pant",
    collection: "sets",
    price: 269,
    description:
      "A tribute to the terrace classics of the 1970s, reimagined with restraint. A stand-collar track jacket with fine contrast piping and a straight-leg track pant to match, in a smooth fabric with a soft, matte lustre.",
    highlights: [
      "Smooth tricot with a matte lustre",
      "Stand collar with full-length zip",
      "Fine contrast piping along the sleeve and leg",
      "Ribbed cuffs and hem",
    ],
    composition: "Main: 65% cotton, 35% polyester tricot. Rib: 95% cotton, 5% elastane.",
    fit: ["Jacket: regular fit, finishes at the hip", "Pant: regular fit, straight leg", "True to size"],
    care: JERSEY_CARE,
    colors: [
      {
        name: "Espresso / Ivory",
        slug: "espresso-ivory",
        swatch: "#3A2D26",
        colorway: { base: "#382C25", secondary: "#45372F", thread: "#382C25", hardware: "brass", trim: "#EAE3D5" },
      },
      {
        name: "Black / Taupe",
        slug: "black-taupe",
        swatch: "#181818",
        colorway: { base: "#19191A", secondary: "#262627", thread: "#19191A", hardware: "gunmetal", trim: "#B5A795" },
      },
    ],
    isNew: true,
    featuredRank: 6,
    createdAt: "2026-11-30",
    completeTheLook: ["classic-slim-denim", "tailored-denim"],
    seo: {
      title: "Signature Track Set — Men's Retro Track Jacket & Pant",
      description:
        "Premium men's tracksuit with stand-collar track jacket and straight track pant with contrast piping. Refined retro sportswear.",
    },
    garment: {
      type: "set",
      top: { kind: "track-jacket", fabric: "tricot" },
      bottom: { kind: "track-pant", fabric: "tricot" },
    },
  },
];
