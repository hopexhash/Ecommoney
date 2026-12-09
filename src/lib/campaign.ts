/**
 * Campaign / editorial image registry. Each slot prefers the new campaign
 * image and falls back to an existing asset until that image is produced, so
 * replacing imagery never requires code changes: drop the file in
 * /public/images/campaign with the slot's file name.
 */
import { existsSync } from "node:fs";
import path from "node:path";

export interface CampaignImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export type CampaignSlot =
  | "heroDesktop" | "heroMobile" | "tileDenim" | "tileSets" | "editorial" | "brandStory" | "philosophy"
  | "worldDenim" | "worldEffortless" | "worldEssentials" | "worldSimplicity" | "bannerAll" | "bannerNew";

type Slot = { file: string; alt: string; w: number; h: number; fallback: { file: string; alt: string; w: number; h: number } };

const AI = " (AI-generated image)";
const R = " (3D render)";

const SLOTS: Record<CampaignSlot, Slot> = {
  heroDesktop: { file: "hero-desktop.webp", alt: `Model in ecru wide-leg jeans and a cream knit polo walking through a sunlit limestone colonnade${AI}`, w: 1536, h: 864, fallback: { file: "about-hero.webp", alt: `BAGDATLI still life${R}`, w: 2400, h: 1350 } },
  heroMobile: { file: "hero-mobile.webp", alt: `Model in ecru wide-leg jeans and a cream knit polo on a sunlit limestone loggia above the sea${AI}`, w: 1024, h: 1536, fallback: { file: "story-niche.webp", alt: `BAGDATLI still life${R}`, w: 1600, h: 2000 } },
  tileDenim: { file: "tile-denim.webp", alt: `Model in dark indigo straight-leg jeans and a white shirt against a sunlit limestone wall${AI}`, w: 960, h: 1280, fallback: { file: "editorial-denim.webp", alt: `Folded BAGDATLI denim${R}`, w: 1600, h: 2000 } },
  tileSets: { file: "tile-sets.webp", alt: `Model in a matching taupe knit polo and trouser set on a sunlit terrace${AI}`, w: 960, h: 1280, fallback: { file: "story-niche.webp", alt: `BAGDATLI set in an arched niche${R}`, w: 1600, h: 2000 } },
  editorial: { file: "editorial-denim-monogram.webp", alt: "Close-up of dark indigo BAGDATLI jeans with the silver B monogram below the coin pocket, worn with a cream knit sweater", w: 1199, h: 1312, fallback: { file: "../products/minimalist-cotton-set/ivory/still-life.webp", alt: `Model in the ivory cotton set seated on a sunlit Mediterranean terrace${AI}`, w: 1024, h: 1280 } },
  philosophy: { file: "packaging-gift-box.webp", alt: "BAGDATLI gift box in warm beige with the BB monogram and a monogrammed ribbon", w: 1086, h: 1448, fallback: { file: "story-niche.webp", alt: "BAGDATLI still life", w: 1600, h: 2000 } },
  brandStory: { file: "brand-story.webp", alt: `A sunlit villa terrace with a folded knit sweater and suede loafers${AI}`, w: 1536, h: 864, fallback: { file: "../products/heritage-knit-set/taupe/still-life.webp", alt: `Model in the taupe knit set on a stone terrace above the sea${AI}`, w: 1024, h: 1280 } },
  worldDenim: { file: "world-denim-edit.webp", alt: `Model in stone-washed jeans and a cream knit polo on a terrace above the sea${AI}`, w: 1024, h: 1280, fallback: { file: "../products/essential-straight-denim/indigo-rinse/still-life.webp", alt: `Folded indigo jeans, a cream sweater and suede loafers on travertine${AI}`, w: 1024, h: 1280 } },
  worldEffortless: { file: "world-effortless.webp", alt: `Model in a heather-grey hoodie set at a sunlit café${AI}`, w: 1024, h: 1280, fallback: { file: "../products/everyday-premium-set/heather-grey/still-life.webp", alt: `Model in the heather-grey hoodie set on a terrace at golden hour${AI}`, w: 1024, h: 1280 } },
  worldEssentials: { file: "world-essentials.webp", alt: `A wardrobe rail with cream knitwear and folded indigo jeans${AI}`, w: 1024, h: 1280, fallback: { file: "../products/heritage-knit-set/cream/still-life.webp", alt: `Model in the cream knit set on a Mediterranean terrace${AI}`, w: 1024, h: 1280 } },
  worldSimplicity: { file: "world-simplicity.webp", alt: `Close-up of hands adjusting a cream knit cuff over indigo jeans${AI}`, w: 1024, h: 1280, fallback: { file: "../products/minimalist-cotton-set/sand/still-life.webp", alt: `Model in the sand cotton set seated on a stone wall${AI}`, w: 1024, h: 1280 } },
  bannerAll: { file: "banner-all.webp", alt: `Model in dark indigo jeans and a cream knit polo in a sunlit courtyard${AI}`, w: 1024, h: 1280, fallback: { file: "hero-mobile.webp", alt: `Model in ecru wide-leg jeans and a cream knit polo under a stone archway${AI}`, w: 1024, h: 1536 } },
  bannerNew: { file: "banner-new.webp", alt: `Model in an espresso track set on a sunlit harbour promenade${AI}`, w: 1024, h: 1280, fallback: { file: "hero-mobile.webp", alt: `Model in ecru wide-leg jeans and a cream knit polo under a stone archway${AI}`, w: 1024, h: 1536 } },
};

/** Banner image per collection handle. */
export const COLLECTION_BANNER: Record<string, CampaignSlot> = {
  all: "bannerAll",
  denim: "tileDenim",
  sets: "tileSets",
  "new-arrivals": "bannerNew",
  "signature-denim": "tileDenim",
  "essential-sets": "tileSets",
  "everyday-luxury": "heroMobile",
};


export function campaignImage(slot: CampaignSlot): CampaignImage {
  const s: Slot = SLOTS[slot];
  const exists = existsSync(path.join(process.cwd(), "public/images/campaign", s.file));
  const pick = exists ? { file: s.file, alt: s.alt, w: s.w, h: s.h } : s.fallback;
  return { src: path.posix.normalize(`/images/campaign/${pick.file}`), alt: pick.alt, width: pick.w, height: pick.h };
}
