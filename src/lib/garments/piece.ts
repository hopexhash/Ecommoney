import type { Rect, Surface } from "./surface";

export interface Piece {
  name: "main" | "top" | "bottom";
  /** Silhouette in front view (mm). Must be left/right symmetric. */
  outline: Path2D;
  /** Bounding region in mm (symmetric in x). */
  bounds: Rect;
  /** Inflation radius (mm): how round the garment's cross-section is. */
  radius: number;
  /** Optional depth scale by position (e.g. flatten waistband under a top). */
  zScale?: (x: number, y: number) => number;
  /** Placement of the piece in the outfit (mm, y down). */
  offset: { x: number; y: number; z: number };
  paint(side: "front" | "back", s: Surface): void;
  /** Point of interest for detail close-ups (mm, front side). */
  detail: { x: number; y: number; w: number; side: "front" | "back" };
  /** Region to crop for folded still-life textures. */
  foldCrop: { side: "front" | "back"; rect: Rect };
}
