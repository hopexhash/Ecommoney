// Builds the AI image brief for every product colourway (5 shots each) and
// every campaign image. Each product uses ONE fixed garment description in all
// of its prompts so the garment stays as consistent as possible across views.
// Output: scripts/imagery/jobs.json (consumed when generating in Figma).
import { writeFileSync } from "node:fs";
import { loadCatalog } from "../garments/catalog-loader.mjs";

const NO = "No logos, no brand names, no text, no watermark.";
// Packshot style (reference: clean luxury merchandising grids): one flat-laid
// product, small and centred with generous empty margin, on a seamless very
// light neutral grey, soft even shadowless light. The storefront tile colour
// (--color-tile) matches PACKSHOT_BG so the image edge is invisible.
export const PACKSHOT_BG = "#EEEDEA";
const PACKSHOT = `viewed from directly above, perfectly centred with generous empty margin on all sides (the product fills only about 55% of the frame height), on a seamless, completely uniform very light neutral grey background (${PACKSHOT_BG}), soft even shadowless studio lighting, crisp true-to-colour fabric detail, no mannequin, no hanger, no props, no model, no harsh shadow. Minimal luxury menswear e-commerce packshot`;
const MODEL = "a tall male model in his early thirties with short dark-brown hair, light stubble and Mediterranean features";
const PLACE = "a sunlit Mediterranean courtyard with warm limestone walls, arched doorways and travertine floor, soft natural late-morning light";

const JEANS_BASE = {
  "essential-straight-denim": "men's straight-leg five-pocket jeans, mid rise, regular fit through seat and thigh, straight leg to a clean full-length hem, small plain tan leather back waist patch",
  "signature-relaxed-denim": "men's relaxed-fit five-pocket jeans, generous seat and thigh gently tapering below the knee, clean full-length hem, small plain tan leather back waist patch",
  "classic-slim-denim": "men's slim-fit five-pocket jeans, narrow leg from knee to ankle, mid rise, clean hem, small plain tan leather back waist patch",
  "vintage-wash-denim": "men's straight-leg five-pocket jeans with an authentic lived-in vintage wash, soft whiskering at the hips and gentle fading on the thighs, small plain tan leather back waist patch",
  "premium-wide-leg-denim": "men's high-rise wide-leg five-pocket jeans, full wide straight leg falling generously onto the shoe, small plain tan leather back waist patch",
  "tailored-denim": "men's tailored denim trousers with a trouser-cut front, slanted side pockets, pressed centre crease, side waist adjusters with small buckles, no rivets, single horn button, clean hem",
};
const JEANS_COLOUR = {
  "essential-straight-denim": { "indigo-rinse": "dark indigo rinse denim with very subtle fading, gold-brown topstitching, antique-brass button and rivets", "mid-stone": "mid-blue stone-washed denim with soft natural fading, gold-brown topstitching, antique-brass button and rivets", ecru: "undyed ecru off-white denim with tone-on-tone cream topstitching, antique-brass button" },
  "signature-relaxed-denim": { "washed-black": "washed black denim faded to a soft charcoal, grey tonal stitching, gunmetal button and rivets", "light-vintage": "light vintage-blue denim, softly faded, gold-brown topstitching, antique-brass button and rivets" },
  "classic-slim-denim": { "deep-indigo": "clean deep-indigo dark denim, tonal navy stitching, antique-brass button", "charcoal-grey": "charcoal grey denim, grey tonal stitching, gunmetal button and rivets" },
  "vintage-wash-denim": { "vintage-blue": "medium vintage-blue denim, gold-brown topstitching, antique-brass button and rivets", "sun-faded": "pale sun-faded light-blue denim, gold-brown topstitching, antique-brass button and rivets" },
  "premium-wide-leg-denim": { ecru: "undyed ecru off-white denim with tone-on-tone cream topstitching, antique-brass button", "raw-indigo": "crisp unwashed raw indigo denim, gold-brown topstitching, antique-brass button and rivets" },
  "tailored-denim": { espresso: "dark espresso-brown denim with tonal brown stitching", indigo: "clean indigo denim with tonal navy stitching" },
};
const JEANS_STYLING = {
  "essential-straight-denim": "a tucked-in fine-knit cream polo, brown leather belt and dark-brown suede loafers",
  "signature-relaxed-denim": "a loose oatmeal crew-neck sweater and white leather sneakers",
  "classic-slim-denim": "a crisp white oxford shirt with rolled sleeves and tan suede loafers",
  "vintage-wash-denim": "a navy cotton polo shirt and off-white leather sneakers",
  "premium-wide-leg-denim": "a tucked-in camel fine-knit sweater, brown leather belt and brown suede loafers",
  "tailored-denim": "a tucked-in ivory knit polo and dark-brown leather loafers",
};

const SET_BASE = {
  "signature-essential-set": "a matching two-piece set: a heavyweight brushed cotton-fleece full-zip hooded sweatshirt with a lined hood, flat drawcords, kangaroo pockets and ribbed cuffs and hem, with matching tapered fleece joggers with ribbed ankle cuffs and side pockets",
  "heritage-knit-set": "a matching two-piece set: a fine-gauge cotton-merino knit long-sleeve polo with a three-button placket and ribbed collar, cuffs and hem, with matching straight-leg fine-knit trousers with an elasticated waist",
  "relaxed-luxury-set": "a matching two-piece set: a cotton-fleece crew-neck sweatshirt with ribbed neckline, cuffs and hem, with matching wide straight-leg sweatpants with open hems and a drawstring waist",
  "everyday-premium-set": "a matching two-piece set: a cotton loopback-jersey pullover hoodie with kangaroo pocket and flat drawcords, with matching joggers with ribbed ankle cuffs",
  "minimalist-cotton-set": "a matching two-piece set: a short-sleeve camp-collar shirt in crisp cotton with horn buttons and a straight hem, with matching relaxed drawstring trousers in the same cotton",
  "signature-track-set": "a matching two-piece set: a zip-up track jacket with stand collar in soft cotton tricot with a single contrast piping line along each sleeve, with matching straight track pants with contrast side piping",
};
const SET_COLOUR = {
  "signature-essential-set": { espresso: "deep espresso brown, tonal drawcords, gunmetal zip", oat: "warm oatmeal beige, tonal drawcords, silver zip", charcoal: "charcoal grey, tonal drawcords, gunmetal zip" },
  "heritage-knit-set": { cream: "warm cream, light horn buttons", taupe: "soft taupe, horn buttons" },
  "relaxed-luxury-set": { stone: "light warm stone grey-beige", "soft-black": "soft black" },
  "everyday-premium-set": { "heather-grey": "heather grey melange", midnight: "midnight navy" },
  "minimalist-cotton-set": { ivory: "ivory white", sand: "warm sand beige" },
  "signature-track-set": { "espresso-ivory": "espresso brown with ivory piping and a brass zip", "black-taupe": "black with taupe piping and a gunmetal zip" },
};
const SET_STYLING = {
  "signature-essential-set": "white leather sneakers",
  "heritage-knit-set": "brown suede loafers",
  "relaxed-luxury-set": "white leather sneakers",
  "everyday-premium-set": "clean white leather sneakers",
  "minimalist-cotton-set": "tan suede loafers",
  "signature-track-set": "white leather sneakers",
};

const products = await loadCatalog();
const jobs = [];
const P = (s) => s.replace(/\s+/g, " ").trim();
for (const p of products) {
  const jeans = p.garment.type === "jeans";
  for (const c of p.colors) {
    const g = jeans ? `${JEANS_BASE[p.handle]}, in ${JEANS_COLOUR[p.handle][c.slug]}` : `${SET_BASE[p.handle]}, both pieces in ${SET_COLOUR[p.handle][c.slug]}`;
    const dir = `public/images/products/${p.handle}/${c.slug}`;
    const styling = jeans ? JEANS_STYLING[p.handle] : SET_STYLING[p.handle];
    const shots = {
      front: jeans
        ? `Product photograph of ${g}, laid perfectly flat and straight, front side up, full length, ${PACKSHOT}. ${NO}`
        : `Product photograph of ${g}, both pieces laid perfectly flat, front side up: the top neatly arranged above the trousers with a small gap, sleeves relaxed at the sides, ${PACKSHOT}. ${NO}`,
      model: `Editorial luxury menswear photograph of ${MODEL} wearing ${g}${jeans ? `, styled with ${styling}` : `, with ${styling}`}. Full-length, standing relaxed in ${PLACE}. Quiet luxury, old-money elegance, muted palette of cream, sand, taupe and dark brown, premium fashion campaign quality. ${NO}`,
      back: jeans
        ? `Product photograph of ${g}, laid perfectly flat and straight, back side up showing the back pockets and waist patch, full length, ${PACKSHOT}. ${NO}`
        : `Product photograph of ${g}, both pieces laid perfectly flat, back side up: the top neatly arranged above the trousers with a small gap, ${PACKSHOT}. ${NO}`,
      detail: jeans
        ? `Macro close-up product photograph of ${g}: the front pocket, waistband, button and topstitching, showing the denim twill texture in sharp detail, shallow depth of field, soft warm studio light, cream background tones. Luxury menswear detail shot. ${NO}`
        : `Macro close-up product photograph of ${g}: fabric texture, ribbing, seams and trims in sharp detail, shallow depth of field, soft warm studio light, cream background tones. Luxury menswear detail shot. ${NO}`,
      "still-life": jeans
        ? `Still-life lifestyle photograph: ${g}, neatly folded on a travertine stone plinth beside ${styling.replace(/^a /, "a folded ")}, warm late-afternoon sunlight casting soft arched window shadows on a limestone wall. Quiet luxury menswear editorial, muted cream, sand and brown palette. ${NO} No people.`
        : `Lifestyle editorial photograph of ${MODEL} wearing ${g} with ${styling}, seated at ease on a low stone wall on a Mediterranean terrace with potted olive trees, soft golden-hour light. Quiet luxury, relaxed elegance, premium fashion campaign. ${NO}`,
    };
    for (const [shot, prompt] of Object.entries(shots)) {
      jobs.push({ id: `${p.handle}/${c.slug}/${shot}`, group: p.handle, prompt: P(prompt), width: 1600, height: 2000, out: `${dir}/${shot === "model" ? "model" : shot}.webp` });
    }
  }
}

const C = "public/images/campaign";
const CAMPAIGN = [
  ["hero-desktop", 2048, 1152, `Cinematic wide luxury menswear campaign photograph: ${MODEL} wearing undyed ecru wide-leg jeans and a tucked-in cream fine-knit polo with brown suede loafers, walking slowly through a sunlit Mediterranean limestone colonnade, positioned slightly right of centre, long soft shadows of arches across a warm plaster wall, generous calm negative space in the centre-left of the frame, natural light, muted palette of cream, sand, taupe and dark brown, shot on medium format film, subtle grain, old-money understated elegance. ${NO}`],
  ["hero-mobile", 1024, 1536, `Vertical luxury menswear campaign photograph: ${MODEL} wearing undyed ecru wide-leg jeans and a tucked-in cream fine-knit polo with brown suede loafers, standing in a sunlit Mediterranean limestone archway, full length in the upper two-thirds of the frame, calm warm stone floor in the lower third, natural light, muted cream, sand and brown palette, medium format film look. ${NO}`],
  ["tile-denim", 1536, 2048, `Editorial menswear photograph: ${MODEL} wearing dark indigo straight-leg jeans and a white oxford shirt with sleeves rolled, leaning against a warm limestone wall in a Mediterranean old town street, soft afternoon light, full length, quiet luxury, muted palette. ${NO}`],
  ["tile-sets", 1536, 2048, `Editorial menswear photograph: ${MODEL} wearing a matching soft taupe fine-knit long-sleeve polo and knit trouser set with brown suede loafers, standing on a sunlit terrace with stone balustrade and the sea softly blurred behind, full length, quiet luxury, muted palette. ${NO}`],
  ["editorial-campaign", 2048, 1152, `Cinematic wide luxury menswear campaign photograph: ${MODEL} wearing a cream camp-collar cotton shirt and matching relaxed trousers, seated on the stone steps of a sunlit Mediterranean villa, olive trees and terracotta pots, warm golden light, generous negative space on the left, medium format film look, quiet luxury. ${NO}`],
  ["collection-denim", 2048, 1152, `Wide editorial menswear photograph: ${MODEL} wearing raw indigo wide-leg jeans and a camel knit sweater, walking past sunlit limestone arches, framed on the right third, calm warm wall across the left, muted palette, medium format film look. ${NO}`],
  ["collection-sets", 2048, 1152, `Wide editorial menswear photograph: ${MODEL} wearing a matching warm oatmeal zip hoodie and jogger set with white sneakers, standing by a tall shuttered window in a sunlit plaster interior, framed on the right third, calm space on the left, muted palette, medium format film look. ${NO}`],
  ["collection-all", 2048, 1152, `Wide editorial menswear photograph: two outfits on ${MODEL} shown as a single moment — wearing dark indigo straight jeans and a cream knit polo, standing in a sunlit Mediterranean courtyard with a stone fountain, framed on the right, warm neutral palette, medium format film look, quiet luxury. ${NO}`],
  ["collection-new", 2048, 1152, `Wide editorial menswear photograph: ${MODEL} wearing a matching espresso-brown track jacket and track pants with ivory piping and white sneakers, walking along a sunlit harbour promenade with pale stone and moored wooden boats softly blurred, framed on the right third, muted palette, medium format film look. ${NO}`],
  ["world-denim-edit", 1600, 2000, `Still-life editorial photograph: a stack of neatly folded men's jeans in raw indigo, mid-blue and ecru denim on a travertine table, warm sunlight with arched window shadows, quiet luxury, muted palette. ${NO}`],
  ["world-effortless", 1600, 2000, `Editorial menswear photograph: ${MODEL} wearing a matching heather-grey hoodie and jogger set, reading a newspaper at a café table on a sunlit Mediterranean square, relaxed, quiet luxury, muted palette, film look. ${NO}`],
  ["world-essentials", 1600, 2000, `Editorial still life: a minimal wooden wardrobe rail with neatly hung cream knitwear, an ivory camp-collar shirt and folded indigo jeans on a shelf, sunlit plaster room, quiet luxury, muted palette. ${NO}`],
  ["world-simplicity", 1600, 2000, `Editorial menswear photograph: close crop of ${MODEL}'s hands adjusting the cuff of a cream fine-knit sweater over dark indigo jeans, sunlit limestone background, quiet luxury detail, muted palette, film look. ${NO}`],
  ["brand-story", 2048, 1152, `Cinematic wide photograph: a sunlit Mediterranean villa terrace at golden hour with limestone arches, terracotta pots and olive trees, a cream linen-covered chair with a folded taupe knit sweater and a pair of brown suede loafers beside it, no people, calm and timeless, muted palette, medium format film look. ${NO}`],
];
for (const [name, w, h, prompt] of CAMPAIGN) jobs.push({ id: `campaign/${name}`, group: "campaign", prompt: P(prompt), width: w, height: h, out: `${C}/${name}.webp` });

writeFileSync("scripts/imagery/jobs.json", JSON.stringify(jobs, null, 1));
const groups = {};
for (const j of jobs) groups[j.group] = (groups[j.group] ?? 0) + 1;
console.log(jobs.length, "jobs", groups);
