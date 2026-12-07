import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PolicyBody } from "@/components/content/PageIntro";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: "Return or exchange unworn BAGDATLI pieces within 30 days of delivery. How returns, exchanges and refunds work.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <>
      <PageIntro eyebrow="Client service" title="Returns & exchanges" crumb="Returns" path="/returns" intro="If a piece is not quite right, you may return or exchange it within 30 days of delivery." />
      <PolicyBody
        sections={[
          {
            id: "conditions",
            title: "Conditions",
            body: (
              <ul>
                <li>Items must be unworn, unwashed and in their original condition with all tags attached.</li>
                <li>Returns must be registered within 30 days of the delivery date.</li>
                <li>For hygiene reasons, items that show signs of wear cannot be accepted.</li>
              </ul>
            ),
          },
          {
            id: "how",
            title: "How to return",
            body: (
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  Contact us via the <Link href="/contact">contact form</Link>
                  {SITE.email ? <> or at <a href={`mailto:${SITE.email}`}>{SITE.email}</a></> : null} with your order number.
                </li>
                <li>You will receive return instructions and a shipping label.</li>
                <li>Pack the items securely, preferably in the original packaging, and hand the parcel to the carrier.</li>
              </ol>
            ),
          },
          {
            id: "exchanges",
            title: "Exchanges",
            body: <p>Need a different size or colour? Mention it when you register your return and we will reserve the new piece for you where stock allows.</p>,
          },
          {
            id: "refunds",
            title: "Refunds",
            body: <p>Once your return has been received and inspected, your refund is issued to the original payment method, usually within 5–10 business days. Original shipping costs are refunded when you return your complete order, in line with EU consumer law.</p>,
          },
          {
            id: "withdrawal",
            title: "Right of withdrawal",
            body: <p>Consumers in the European Union have a statutory 14-day right of withdrawal. Our 30-day return window extends, and does not limit, these rights.</p>,
          },
        ]}
      />
    </>
  );
}
