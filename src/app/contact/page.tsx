import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/content/PageIntro";
import { ContactForm } from "./ContactForm";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact BAGDATLI client service for questions about orders, sizing, returns, press or wholesale.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Client service" title="Contact us" crumb="Contact" path="/contact" intro="We are happy to help with orders, sizing advice and anything else. We aim to reply within one business day." />
      <div className="container-luxe grid grid-cols-1 gap-16 pb-28 md:grid-cols-12 md:pb-40">
        <div className="md:col-span-7">
          <ContactForm />
        </div>
        <aside className="space-y-10 text-[14px] md:col-span-4 md:col-start-9">
          {SITE.email && (
            <div>
              <h2 className="label mb-3">Email</h2>
              <a href={`mailto:${SITE.email}`} className="link-underline text-espresso">{SITE.email}</a>
            </div>
          )}
          <div>
            <h2 className="label mb-3">Hours</h2>
            <p className="text-muted">Monday to Friday, 9:00–17:00 CET</p>
          </div>
          <div>
            <h2 className="label mb-3">Quick links</h2>
            <ul className="space-y-2 text-muted">
              <li><Link href="/track-order" className="hover:text-espresso">Track your order</Link></li>
              <li><Link href="/returns" className="hover:text-espresso">Returns & exchanges</Link></li>
              <li><Link href="/size-guide" className="hover:text-espresso">Size guide</Link></li>
              <li><Link href="/faq" className="hover:text-espresso">FAQ</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
