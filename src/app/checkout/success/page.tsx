import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { stripe } from "@/lib/server/stripe";
import { formatMoney } from "@/lib/i18n/markets";
import { ClearBag } from "./ClearBag";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };

interface Session {
  id: string;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid" | "no_payment_required";
  amount_total: number | null;
  currency: string | null;
  customer_details?: { email?: string | null; name?: string | null } | null;
}

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <section className="container-luxe pt-page min-h-[70svh] pb-32">
      <Suspense fallback={<p className="text-muted">Confirming your order…</p>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const sp = await searchParams;
  const id = typeof sp.session_id === "string" && /^cs_[A-Za-z0-9_]+$/.test(sp.session_id) ? sp.session_id : null;
  let session: Session | null = null;
  if (id && process.env.STRIPE_SECRET_KEY) {
    try {
      session = await stripe<Session>("GET", `checkout/sessions/${id}`);
    } catch {
      session = null;
    }
  }

  // Only a payment Stripe confirms as paid is shown as a successful order.
  if (!session || session.payment_status !== "paid") {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="eyebrow mb-4 text-muted">Order status</p>
        <h1 className="font-display text-[clamp(2.2rem,4vw,3.4rem)]">We could not confirm a payment</h1>
        <p className="mt-6 text-[14.5px] leading-relaxed text-muted">
          {session?.status === "open"
            ? "Your payment has not been completed yet. You can return to your bag to try again."
            : "If you completed a payment, you will receive a confirmation email shortly. Otherwise, your bag is saved and you can try again."}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/cart" className="btn btn-primary">Return to bag</Link>
          <Link href="/contact" className="btn btn-outline">Contact us</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      <ClearBag />
      <p className="eyebrow mb-4 text-muted">Thank you</p>
      <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.8rem)]">Your order is confirmed</h1>
      <p className="mt-6 text-[14.5px] leading-relaxed text-muted">
        {session.customer_details?.name ? `${session.customer_details.name.split(" ")[0]}, thank you` : "Thank you"} for choosing MASAL.
        {session.customer_details?.email ? ` A confirmation has been sent to ${session.customer_details.email}.` : ""}
      </p>
      {session.amount_total !== null && session.currency && (
        <p className="mt-4 text-[13px] text-espresso">Total paid: {formatMoney(session.amount_total, session.currency.toUpperCase())}</p>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/collections/all" className="btn btn-primary">Continue shopping</Link>
        <Link href="/track-order" className="btn btn-outline">Track your order</Link>
      </div>
    </div>
  );
}
