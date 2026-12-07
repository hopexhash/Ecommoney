import type { Metadata } from "next";
import { getProducts } from "@/lib/commerce";
import { toCard } from "@/lib/commerce/card";
import { CheckoutPreview, type PreviewLine } from "./CheckoutPreview";

export const metadata: Metadata = {
  title: "Checkout preview",
  description: "A preview of the BAGDATLI checkout.",
  robots: { index: false, follow: false },
};

/**
 * Design preview of the checkout steps, using the visitor's bag (or two sample
 * pieces when the bag is empty). It collects no payment details and places no
 * order: real payment happens on the connected provider's secure checkout.
 */
export default async function CheckoutPreviewPage() {
  const products = (await getProducts()).map(toCard);
  const sample: PreviewLine[] = products.slice(0, 2).map((p) => {
    const c = p.colors[0];
    return { key: p.handle, title: p.title.replace(/^BAGDATLI\s+/, ""), detail: `${c.name} · Size ${p.sizes[Math.min(2, p.sizes.length - 1)]}`, image: c.front, price: p.price, quantity: 1 };
  });
  return <CheckoutPreview sample={sample} />;
}
