/**
 * Garment specification used by the BAGDATLI procedural 3D garment studio.
 *
 * These specs describe *how a product is constructed* (cut, trims, wash) so the
 * studio can build a real 3D mesh, paint physically-based textures and render
 * studio photography from it. They are deliberately decoupled from commerce
 * data: when real manufacturer photography / CAD assets arrive, the product
 * simply points at those files instead and the spec is no longer used.
 */

export type FabricKind =
  | "denim" // 2/1 or 3/1 twill with slub
  | "fleece" // brushed loopback / french terry, face side
  | "knit" // fine-gauge knit with rib structure
  | "cotton" // plain-weave cotton / poplin
  | "tricot"; // smooth track fabric with soft sheen

export type LegShape = "straight" | "relaxed" | "slim" | "wide" | "tailored";

export type TopKind =
  | "zip-hoodie"
  | "hoodie"
  | "crewneck"
  | "knit-polo"
  | "camp-shirt"
  | "track-jacket";

export type BottomKind =
  | "jogger" // tapered with rib cuff
  | "sweatpant-wide" // wide open hem
  | "knit-trouser" // straight with pressed crease
  | "drawstring-trouser" // relaxed straight, cotton
  | "track-pant"; // straight with side piping

export interface Colorway {
  /** Base cloth colour (sRGB hex). */
  base: string;
  /** Secondary tone: denim weft / heather fleck / knit shadow. */
  secondary: string;
  /** Sewing thread colour. */
  thread: string;
  /** Hardware: "brass" | "gunmetal" | "silver" | "horn" (buttons) */
  hardware: "brass" | "gunmetal" | "silver" | "horn";
  /** Contrast trim (track piping etc). */
  trim?: string;
  /** Wash intensity for denim, 0 (raw) … 1 (heavily faded). */
  wash?: number;
}

export interface JeansSpec {
  type: "jeans";
  fabric: "denim";
  leg: LegShape;
  /** Pressed centre crease (tailored). */
  crease?: boolean;
  /** Side waist adjusters instead of belt loops. */
  sideAdjusters?: boolean;
}

export interface SetSpec {
  type: "set";
  top: { kind: TopKind; fabric: FabricKind };
  bottom: { kind: BottomKind; fabric: FabricKind };
}

export type GarmentSpec = JeansSpec | SetSpec;

export type ShotKind = "front" | "angle" | "back" | "detail" | "still-life";
