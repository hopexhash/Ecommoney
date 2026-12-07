import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageIntro } from "@/components/content/PageIntro";
import { JsonLd } from "@/lib/seo";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about BAGDATLI orders, shipping, returns, sizing, payment and care.",
  alternates: { canonical: "/faq" },
};

const FAQ: { group: string; items: { q: string; a: string; extra?: ReactNode }[] }[] = [
  {
    group: "Orders & payment",
    items: [
      { q: "Which payment methods do you accept?", a: "iDEAL, Visa, Mastercard, Apple Pay, Google Pay and PayPal. Available methods depend on your country and device and are shown at checkout." },
      { q: "Is checkout secure?", a: "Yes. Payments are processed on a secure, PCI-compliant hosted checkout. We never see or store your full card details." },
      { q: "Can I change or cancel my order?", a: `Contact us as soon as possible ${SITE.email ? `at ${SITE.email}` : "via the contact form"}. If your order has not yet been dispatched, we will do our best to adjust it.` },
    ],
  },
  {
    group: "Shipping",
    items: [
      { q: "Where do you ship?", a: "We ship throughout the Netherlands, the European Union, the UK, Switzerland, Norway, North America and selected international destinations." },
      { q: "How much does shipping cost?", a: "Rates depend on your destination, starting at €4.95 in the Netherlands, with complimentary delivery above a threshold per region. See the shipping page for details." },
      { q: "Will I pay import duties?", a: "Orders within the EU include VAT and have no import duties. Outside the EU, local duties and taxes may apply." },
    ],
  },
  {
    group: "Returns",
    items: [
      { q: "What is your return policy?", a: "You can return unworn items with tags attached within 30 days of delivery." },
      { q: "How long does a refund take?", a: "Refunds are issued to your original payment method within 5–10 business days of us receiving your return." },
    ],
  },
  {
    group: "Sizing & care",
    items: [
      { q: "How do your jeans fit?", a: "Each cut has its own fit description on the product page. Jeans are sized by waist in inches; our size guide lists body measurements for every size." },
      { q: "Are the sets sold as a pair?", a: "Yes, each set includes the top and the matching bottom in the same size." },
      { q: "How should I care for my denim?", a: "Wash sparingly, inside out, cold, and line dry. Our journal has a full denim care guide." },
    ],
  },
  {
    group: "Product imagery",
    items: [
      { q: "Are the product images photographs?", a: "Not yet. Our current product and campaign images are AI-generated visuals, and a few are computer-generated 3D renders; each one is labelled as such. They are created to show the design, colour and styling of each piece and will be replaced with photography of the actual garments." },
    ],
  },
];

export default function FaqPage() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } }))),
  };
  return (
    <>
      <PageIntro eyebrow="Client service" title="Frequently asked questions" crumb="FAQ" path="/faq" />
      <div className="container-luxe grid grid-cols-[minmax(0,1fr)] gap-14 pb-28 md:grid-cols-[220px_minmax(0,1fr)] md:gap-20 md:pb-40">
        <nav aria-label="FAQ topics" className="hidden md:block">
          <ul className="sticky top-[calc(var(--header-h)+2rem)] space-y-3 text-[12.5px]">
            {FAQ.map((g) => (
              <li key={g.group}>
                <a href={`#${g.group.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="text-muted hover:text-espresso">{g.group}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl">
          {FAQ.map((g) => (
            <section key={g.group} id={g.group.toLowerCase().replace(/[^a-z]+/g, "-")} className="mb-14" aria-label={g.group}>
              <h2 className="heading mb-4 text-[1.2rem]">{g.group}</h2>
              {g.items.map((i) => (
                <details key={i.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] text-espresso [&::-webkit-details-marker]:hidden">
                    {i.q}
                    <span className="relative h-3 w-3 shrink-0" aria-hidden="true">
                      <span className="absolute left-0 top-1/2 h-px w-3 bg-espresso" />
                      <span className="absolute left-1/2 top-0 h-3 w-px bg-espresso transition-transform duration-300 group-open:scale-y-0" />
                    </span>
                  </summary>
                  <p className="pb-6 text-[14px] leading-[1.8] text-muted">{i.a}</p>
                </details>
              ))}
            </section>
          ))}
          <p className="text-[14px] text-muted">
            Didn&apos;t find your answer? <Link href="/contact" className="link-underline text-espresso">Contact us</Link>.
          </p>
        </div>
      </div>
      <JsonLd data={ld} />
    </>
  );
}
