import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/content/PageIntro";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Follow the status and delivery of your BAGDATLI order.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  const accountUrl = process.env.NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL;
  return (
    <>
      <PageIntro eyebrow="Client service" title="Track your order" crumb="Track order" path="/track-order" intro="Your shipping confirmation email contains a tracking link that shows your parcel's live status with the carrier." />
      <div className="container-luxe grid gap-8 pb-28 md:grid-cols-3 md:pb-40">
        <div className="border border-line p-8">
          <h2 className="label">Shipping confirmation</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">Open the email we sent when your order was dispatched and select <em>Track parcel</em>.</p>
        </div>
        <div className="border border-line p-8">
          <h2 className="label">Your account</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">View every order, its status and tracking details in your account.</p>
          {accountUrl ? (
            <a href={accountUrl} className="btn btn-outline mt-6">View orders</a>
          ) : (
            <Link href="/account" className="btn btn-outline mt-6">Account</Link>
          )}
        </div>
        <div className="border border-line p-8">
          <h2 className="label">Need help?</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-muted">Can&apos;t find your confirmation? Send us your order number and we will look it up for you.</p>
          <Link href="/contact" className="btn btn-outline mt-6">Contact us</Link>
        </div>
      </div>
    </>
  );
}
