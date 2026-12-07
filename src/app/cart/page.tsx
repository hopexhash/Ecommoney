import type { Metadata } from "next";
import { CartPageView } from "./CartPageView";

export const metadata: Metadata = { title: "Your Bag", alternates: { canonical: "/cart" }, robots: { index: false } };

export default function CartPage() {
  return (
    <section className="container-luxe pt-page min-h-[70svh] pb-28 md:pb-40">
      <h1 className="heading mb-12 text-[clamp(1.6rem,3vw,2.4rem)]">Your bag</h1>
      <CartPageView />
    </section>
  );
}
