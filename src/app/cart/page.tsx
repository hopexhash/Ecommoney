import type { Metadata } from "next";
import { CartPageView } from "./CartPageView";

export const metadata: Metadata = { title: "Your Bag", alternates: { canonical: "/cart" }, robots: { index: false } };

export default function CartPage() {
  return (
    <section className="container-luxe pt-page min-h-[70svh] pb-28 md:pb-40">
      <h1 className="font-display mb-12 text-[clamp(2.6rem,5vw,4.4rem)]">Your bag</h1>
      <CartPageView />
    </section>
  );
}
