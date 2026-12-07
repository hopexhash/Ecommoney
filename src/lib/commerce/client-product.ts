import type { Product, ProductColor } from "./types";

/** Product payload safe & lean for client components (no garment specs). */
export type ClientColor = Omit<ProductColor, "colorway">;
export type ClientProduct = Omit<Product, "garment" | "colors" | "seo"> & { colors: ClientColor[] };

export function toClientProduct(p: Product): ClientProduct {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { garment, seo, colors, ...rest } = p;
  return { ...rest, colors: colors.map(({ colorway, ...c }) => c) };
}
