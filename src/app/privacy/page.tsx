import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PolicyBody } from "@/components/content/PageIntro";
import { SITE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How BAGDATLI collects, uses and protects your personal data in accordance with the GDPR.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy policy" crumb="Privacy" path="/privacy" intro="We respect your privacy and process personal data only for clear purposes, in line with the EU General Data Protection Regulation (GDPR)." />
      <PolicyBody
        sections={[
          { id: "controller", title: "Who we are", body: <p>{SITE.legalName} is the controller of the personal data processed through this website. You can reach us at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p> },
          {
            id: "data",
            title: "What we collect",
            body: (
              <ul>
                <li>Order data: name, addresses, email, phone number and the items you purchase.</li>
                <li>Payment data is processed directly by our payment providers; we never see or store full card details.</li>
                <li>Communication: messages you send us via the contact form or email.</li>
                <li>Newsletter: your email address, if you subscribe.</li>
                <li>Technical data: your bag and country preference are stored on your own device (local storage and a functional cookie).</li>
              </ul>
            ),
          },
          {
            id: "purposes",
            title: "Why we use it",
            body: <p>To process and deliver your order (performance of contract), to comply with legal obligations such as tax records, to answer your questions, and — only with your consent — to send you our newsletter. You can unsubscribe at any time.</p>,
          },
          { id: "sharing", title: "Who we share it with", body: <p>Only with service providers that help us run the store, such as our e-commerce platform, payment providers, carriers and email service. They process data on our behalf under data processing agreements. We do not sell your personal data.</p> },
          { id: "retention", title: "How long we keep it", body: <p>Order records are kept for as long as required by tax law (seven years in the Netherlands). Other data is deleted when it is no longer needed for the purpose it was collected for.</p> },
          { id: "rights", title: "Your rights", body: <p>You have the right to access, rectify, erase, restrict or port your data, and to object to processing. Contact us to exercise these rights. You may also lodge a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).</p> },
          { id: "cookies", title: "Cookies", body: <p>See our <Link href="/cookies">cookie policy</Link>.</p> },
        ]}
      />
    </>
  );
}
