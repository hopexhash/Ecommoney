/**
 * Editorial tiles (videos and photos) placed between the products of a
 * collection grid, two columns wide.
 *
 * To add one:
 *  1. Put the file in /public/videos (MP4, H.264, muted, ideally 1280–1920px wide,
 *     under ~4 MB) or /public/images/campaign, plus a poster image for videos.
 *  2. Add an entry below under the collection's handle. `after` is the number of
 *     products shown before the tile.
 * Tiles are shown in the default view and hidden while filters are applied.
 */
export type CollectionMedia = {
  after: number;
  type: "video" | "image";
  src: string;
  /** Still frame for videos: shown while loading and to visitors who prefer reduced motion. */
  poster?: string;
  alt: string;
  /** Optional caption and link shown under the tile. */
  title?: string;
  href?: string;
  /** CSS object-position, to keep the subject in frame. */
  focus?: string;
};

const COLONNADE: Omit<CollectionMedia, "after"> = {
  type: "video",
  src: "/videos/campaign-colonnade.mp4",
  poster: "/videos/campaign-colonnade-poster.webp",
  alt: "Model in ecru wide-leg jeans and a cream knit polo in a sunlit limestone colonnade (motion created from an AI-generated image)",
  title: "The Ecru Edit",
  href: "/products/premium-wide-leg-denim",
  focus: "60% 20%",
};
const DENIM_TILE: Omit<CollectionMedia, "after"> = {
  type: "image",
  src: "/images/campaign/tile-denim.webp",
  alt: "Model in dark indigo straight-leg jeans and a white shirt against a sunlit limestone wall (AI-generated image)",
  title: "Signature Denim",
  href: "/collections/signature-denim",
  focus: "50% 22%",
};
const SETS_TILE: Omit<CollectionMedia, "after"> = {
  type: "image",
  src: "/images/campaign/tile-sets.webp",
  alt: "Model in a matching taupe knit polo and trouser set on a sunlit terrace (AI-generated image)",
  title: "Essential Sets",
  href: "/collections/essential-sets",
  focus: "50% 20%",
};

export const COLLECTION_MEDIA: Record<string, CollectionMedia[]> = {
  all: [
    { after: 4, ...COLONNADE },
    { after: 10, ...SETS_TILE },
  ],
  denim: [{ after: 4, ...COLONNADE }],
  sets: [{ after: 4, ...SETS_TILE }],
  "new-arrivals": [{ after: 4, ...COLONNADE }],
  "signature-denim": [{ after: 4, ...DENIM_TILE }],
  "essential-sets": [{ after: 4, ...SETS_TILE }],
};
