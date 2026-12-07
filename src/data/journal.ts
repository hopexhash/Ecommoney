/**
 * The BAGDATLI Journal — editorial content for customers and organic search.
 * Each article is structured content (no HTML injection). Add new entries to
 * publish; they appear in /journal, the sitemap and article structured data.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "products"; handles: string[] };

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: "Style" | "Care" | "Fit" | "Perspective";
  date: string;
  readingTime: number;
  image: { src: string; alt: string };
  seo: { title: string; description: string };
  body: Block[];
}

export const ARTICLES: Article[] = [
  {
    slug: "how-to-choose-the-right-jean-fit",
    title: "How to Choose the Right Jean Fit",
    excerpt: "Straight, slim, relaxed, wide or tailored — a calm, practical guide to finding the cut that suits your frame and your wardrobe.",
    category: "Fit",
    date: "2026-11-24",
    readingTime: 6,
    image: { src: "/images/campaign/journal-fit.webp", alt: "Folded BAGDATLI jeans in several washes on a travertine plinth, 3D render" },
    seo: {
      title: "How to Choose the Right Jean Fit — A Men's Guide",
      description: "Straight, slim, relaxed, wide leg or tailored? How to choose the right men's jean fit for your build, shoes and style — from the BAGDATLI journal.",
    },
    body: [
      { type: "p", text: "The right pair of jeans is less about trend and more about proportion. A good fit traces your frame without gripping it, sits cleanly at the waist and falls to the shoe in an unbroken line. Here is how we think about each BAGDATLI cut." },
      { type: "h2", text: "Start with the rise" },
      { type: "p", text: "Rise is the distance from the crotch seam to the top of the waistband. A mid rise sits just below the navel and is the most versatile. A higher rise lengthens the leg visually and pairs naturally with tucked-in knitwear and shorter jackets — which is why our wide leg is cut high." },
      { type: "h2", text: "Then choose the leg" },
      { type: "list", items: [
        "Straight: the default for a reason. Even from knee to hem, it works with loafers, boots and clean sneakers.",
        "Slim: narrow through the thigh and leg for a precise line. Best with low-profile shoes and fine knitwear.",
        "Relaxed: room in the seat and thigh with a gentle taper — comfortable without looking careless.",
        "Wide leg: a deliberate, fluid volume. Let it break slightly on the shoe and keep the top half neat.",
        "Tailored: a trouser-inspired cut with a pressed crease. The most refined option for smart-casual dressing.",
      ] },
      { type: "h2", text: "Length and the break" },
      { type: "p", text: "For a clean, modern line, aim for little to no break on straight and slim cuts — the hem should just kiss the top of the shoe. Wide legs can take a soft single break. If you are between lengths, choose the longer pair and have it hemmed: a good alterations tailor is one of the best investments in any wardrobe." },
      { type: "quote", text: "Proportion first. Everything else follows." },
      { type: "h2", text: "Finding your size" },
      { type: "p", text: "Measure a pair you already love, flat, from one side of the waistband to the other, and compare it with our size guide. Rigid cotton denim relaxes slightly with wear; denim with a touch of elastane keeps its shape more closely." },
      { type: "products", handles: ["essential-straight-denim", "tailored-denim", "premium-wide-leg-denim"] },
    ],
  },
  {
    slug: "caring-for-premium-denim",
    title: "Caring for Premium Denim",
    excerpt: "Wash less, wash cold, dry flat. The quiet rituals that keep good denim looking its best for years.",
    category: "Care",
    date: "2026-11-10",
    readingTime: 4,
    image: { src: "/images/campaign/journal-care.webp", alt: "Close-up of BAGDATLI denim twill, stitching and a brass rivet, 3D render" },
    seo: {
      title: "How to Care for Premium Denim — Washing & Storage Guide",
      description: "How to wash, dry and store premium jeans so the colour and shape last. Practical denim care advice from BAGDATLI.",
    },
    body: [
      { type: "p", text: "Good denim rewards patience. The less you interfere, the better it ages: colour fades where you move, the fabric softens and the jeans become unmistakably yours." },
      { type: "h2", text: "Wash less" },
      { type: "p", text: "Most jeans do not need washing after every wear. Air them out overnight, spot-clean small marks with a damp cloth and wash only when they genuinely need it." },
      { type: "h2", text: "When you do wash" },
      { type: "list", items: [
        "Turn the jeans inside out and close the button and zip.",
        "Wash cold (30°C or below) with a mild detergent, with similar colours.",
        "Skip the fabric softener — it coats cotton fibres.",
        "Never tumble dry. Reshape and dry flat or hang in the shade.",
      ] },
      { type: "h2", text: "Storage" },
      { type: "p", text: "Fold denim over a shelf or hang it by the belt loops. Avoid prolonged direct sunlight, which can fade indigo unevenly. Knitwear from our sets should always be stored folded." },
      { type: "products", handles: ["classic-slim-denim", "vintage-wash-denim"] },
    ],
  },
  {
    slug: "the-quiet-luxury-wardrobe",
    title: "The Quiet Luxury Wardrobe: Seven Principles",
    excerpt: "Fewer, better things. A considered approach to building a wardrobe that speaks softly and lasts.",
    category: "Perspective",
    date: "2026-10-28",
    readingTime: 5,
    image: { src: "/images/campaign/journal-wardrobe.webp", alt: "A BAGDATLI set hanging on a wooden hanger in an arched plaster niche, 3D render" },
    seo: {
      title: "The Quiet Luxury Wardrobe for Men — Seven Principles",
      description: "What quiet luxury and old money style really mean, and seven principles for building a timeless men's wardrobe.",
    },
    body: [
      { type: "p", text: "Quiet luxury is not a look so much as a discipline: choosing pieces for their proportion, their cloth and their longevity rather than their logos. It is a wardrobe that looks better the less it tries." },
      { type: "h2", text: "Seven principles" },
      { type: "list", items: [
        "Fit before everything. An ordinary garment that fits well outclasses an expensive one that does not.",
        "A restrained palette. Ivory, cream, taupe, espresso, charcoal and indigo all work with one another.",
        "Texture over pattern. Twill, knit and brushed cotton add depth without noise.",
        "Repeat your favourites. Uniform dressing is a mark of confidence, not a lack of imagination.",
        "Invest in the base layers. Denim and knitwear are worn most — they deserve the most attention.",
        "Care for what you own. Washing less and storing well extend a garment's life considerably.",
        "Let details be discovered, not announced.",
      ] },
      { type: "quote", text: "A legacy of elegance." },
      { type: "products", handles: ["heritage-knit-set", "essential-straight-denim"] },
    ],
  },
  {
    slug: "how-to-wear-a-matching-set",
    title: "How to Wear a Matching Set — and Break It Up",
    excerpt: "A matching set is three outfits in one. Here is how to wear it together with intent, and apart with ease.",
    category: "Style",
    date: "2026-10-12",
    readingTime: 4,
    image: { src: "/images/campaign/journal-sets.webp", alt: "Folded BAGDATLI matching set on a travertine plinth in natural light, 3D render" },
    seo: {
      title: "How to Wear a Men's Matching Set (and Style It Separately)",
      description: "Styling advice for men's matching sets and tracksuits: how to wear them together with polish, and how to pair each piece with denim and knitwear.",
    },
    body: [
      { type: "p", text: "Worn together, a matching set creates a long, unbroken column of colour — the easiest way to look composed with almost no effort. Worn apart, each piece becomes a versatile staple." },
      { type: "h2", text: "Together" },
      { type: "list", items: [
        "Keep everything else quiet: a white or cream tee, clean leather sneakers or suede loafers.",
        "Mind the proportions. A relaxed top pairs best with a tapered or straight bottom.",
        "Add one considered layer — an overcoat in camel or charcoal elevates the whole look.",
      ] },
      { type: "h2", text: "Apart" },
      { type: "p", text: "Pair the zip hoodie or crewneck with straight or tailored denim for an elevated weekend uniform. The knit polo from the Heritage Knit Set works beautifully with wide-leg ecru denim. The jogger or track pant can be worn with a fine merino crewneck for travel days." },
      { type: "products", handles: ["signature-essential-set", "signature-track-set", "relaxed-luxury-set"] },
    ],
  },
];
