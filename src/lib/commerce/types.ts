import type { GarmentSpec, Colorway } from "@/lib/garments/types";

/** Money is always stored in minor units (cents) to avoid float errors. */
export interface Money {
  amount: number; // minor units
  currencyCode: string; // ISO 4217
}

export type ImageRole =
  | "render-front" // 1. 3D render, front
  | "model" // 2. model wearing the garment (photography to be supplied)
  | "render-angle" // 3/4 view render (used until model photography exists)
  | "render-back" // 3. rear view
  | "detail" // 4. close-up of fabric, stitching, hardware
  | "lifestyle"; // 5. editorial / still life

export interface ProductImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  role: ImageRole;
  /** True when the image is a computer-generated render (not a photograph). */
  rendered?: boolean;
  /** True when the image was generated with AI (not a photograph of the product). */
  generated?: boolean;
}

export interface ProductColor {
  name: string;
  slug: string;
  swatch: string; // hex shown in swatches
  images: ProductImage[];
  /** Albedo texture for the interactive 3D viewer (swapped onto the GLB). */
  textures?: { top?: string; bottom?: string; main?: string };
  colorway?: Colorway;
}

export interface ProductVariant {
  id: string; // stable id (Shopify GID when Shopify is the provider)
  sku: string;
  color: string; // colour slug
  size: string;
  price: Money;
  compareAtPrice?: Money;
  available: boolean;
  quantityAvailable: number;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  /** Short line under the title, e.g. "Straight leg · Mid rise". */
  subtitle: string;
  collection: CollectionHandle;
  description: string;
  highlights: string[];
  composition: string;
  fit: string[];
  care: string[];
  price: Money;
  compareAtPrice?: Money;
  sizes: string[];
  sizeSystem: "waist" | "alpha";
  colors: ProductColor[];
  variants: ProductVariant[];
  tags: string[];
  isNew: boolean;
  /** Ordering weight for "Featured" sort. Lower first. */
  featuredRank: number;
  createdAt: string;
  /** Interactive 3D model (GLB). Optional — viewer is lazy-loaded. */
  model3d?: { src: string; kind: "jeans" | "set" };
  completeTheLook: string[];
  seo: { title: string; description: string };
  garment?: GarmentSpec;
  /** Handles of the Shopify collections this product belongs to (Shopify provider only). */
  collections?: string[];
}

export type CollectionHandle = "denim" | "sets";

export interface Collection {
  handle: string;
  title: string;
  eyebrow: string;
  description: string;
  longDescription: string;
  image: { src: string; alt: string; width: number; height: number };
  seo: { title: string; description: string };
  /** Which products belong to the collection (serializable rule). */
  rule: { collection?: CollectionHandle; isNew?: boolean; handles?: string[] };
  /** True when the collection exists in Shopify: membership then comes from Shopify. */
  fromShopify?: boolean;
}

export interface CheckoutLine {
  variantId: string;
  quantity: number;
}
