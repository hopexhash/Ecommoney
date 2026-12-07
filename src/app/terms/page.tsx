import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PolicyBody } from "@/components/content/PageIntro";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms and conditions that apply to purchases from BAGDATLI.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const kvk = process.env.NEXT_PUBLIC_COMPANY_COC;
  const vat = process.env.NEXT_PUBLIC_COMPANY_VAT;
  const address = process.env.NEXT_PUBLIC_COMPANY_ADDRESS;
  return (
    <>
      <PageIntro eyebrow="Legal" title="Terms & conditions" crumb="Terms" path="/terms" intro="These terms apply to every order placed on this website." />
      <PolicyBody
        sections={[
          {
            id: "seller",
            title: "Seller",
            body: (
              <p>
                This online store is operated by {SITE.legalName}
                {address ? `, ${address}` : ""}.{kvk ? ` Chamber of Commerce: ${kvk}.` : ""}
                {vat ? ` VAT: ${vat}.` : ""} Contact:{" "}
                {SITE.email ? <a href={`mailto:${SITE.email}`}>{SITE.email}</a> : <Link href="/contact">contact form</Link>}.
              </p>
            ),
          },
          { id: "orders", title: "Orders & contract", body: <p>A contract is concluded when you receive our order confirmation by email. We reserve the right to cancel orders in case of obvious pricing errors or insufficient stock, in which case any payment is refunded in full.</p> },
          { id: "prices", title: "Prices & payment", body: <p>Prices are shown in euro and include VAT for deliveries within the EU. Prices in other currencies are indicative. Payment is processed securely by our payment provider at checkout.</p> },
          { id: "delivery", title: "Delivery", body: <p>Delivery times and costs are described on our <Link href="/shipping">shipping page</Link>. Risk passes to you upon delivery.</p> },
          { id: "withdrawal", title: "Returns & withdrawal", body: <p>You may withdraw from your purchase within 14 days without giving a reason, and we offer an extended 30-day return window. See <Link href="/returns">returns & exchanges</Link>.</p> },
          { id: "warranty", title: "Conformity & complaints", body: <p>Our products are covered by the statutory guarantee of conformity. If something is wrong with your order, please contact us; we aim to respond within two business days. EU consumers may also use the European Commission&apos;s online dispute resolution platform.</p> },
          { id: "law", title: "Governing law", body: <p>These terms are governed by Dutch law, without prejudice to the mandatory consumer protection rules of your country of residence.</p> },
        ]}
      />
    </>
  );
}
