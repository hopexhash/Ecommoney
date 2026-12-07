import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/content/PageIntro";

export const metadata: Metadata = { title: "Account", description: "Sign in to view your BAGDATLI orders and details.", alternates: { canonical: "/account" }, robots: { index: false } };

/**
 * Accounts are handled by Shopify Customer Accounts (passwordless, secure,
 * hosted by Shopify). We link out rather than storing credentials ourselves.
 */
export default function AccountPage() {
  const url = process.env.NEXT_PUBLIC_SHOPIFY_ACCOUNT_URL;
  return (
    <>
      <PageIntro eyebrow="Account" title="Your account" crumb="Account" path="/account" intro={url ? "Sign in securely with your email to view orders, track deliveries and manage your addresses." : "Customer accounts are coming soon. Until then, every order confirmation email includes a link to view your order status."}>
        <div className="mt-10 flex flex-wrap gap-3">
          {url ? (
            <a href={url} className="btn btn-primary">Sign in</a>
          ) : (
            <Link href="/track-order" className="btn btn-primary">Track an order</Link>
          )}
          <Link href="/contact" className="btn btn-outline">Contact us</Link>
        </div>
      </PageIntro>
      <div className="pb-24" />
    </>
  );
}
