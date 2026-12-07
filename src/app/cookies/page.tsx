import type { Metadata } from "next";
import { PageIntro, PolicyBody } from "@/components/content/PageIntro";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Which cookies and local storage BAGDATLI uses and why.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Cookie policy" crumb="Cookies" path="/cookies" intro="We keep cookies to a minimum. This site does not use advertising or tracking cookies." />
      <PolicyBody
        sections={[
          {
            id: "functional",
            title: "Functional storage",
            body: (
              <div className="not-prose overflow-x-auto overflow-y-hidden">
                <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-line-strong">
                      <th scope="col" className="py-3 pr-4 font-medium">Name</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Type</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Purpose</th>
                      <th scope="col" className="py-3 font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted">
                    <tr className="border-b border-line">
                      <td className="py-3 pr-4 text-espresso">bagdatli_country</td>
                      <td className="py-3 pr-4">Cookie</td>
                      <td className="py-3 pr-4">Remembers your shipping country and currency</td>
                      <td className="py-3">1 year</td>
                    </tr>
                    <tr className="border-b border-line">
                      <td className="py-3 pr-4 text-espresso">bagdatli:store:v1</td>
                      <td className="py-3 pr-4">Local storage</td>
                      <td className="py-3 pr-4">Keeps the contents of your bag between visits</td>
                      <td className="py-3">Until cleared</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ),
          },
          { id: "checkout", title: "Checkout & payments", body: <p>When you proceed to checkout you are redirected to our payment provider (Shopify Checkout or Stripe), which sets its own strictly necessary cookies for security and fraud prevention, governed by its own privacy policy.</p> },
          { id: "analytics", title: "Analytics", body: <p>We do not currently use analytics or marketing cookies. Should this change, we will ask for your consent first and update this page.</p> },
          { id: "control", title: "Managing cookies", body: <p>You can delete cookies and local storage at any time in your browser settings. Clearing them will empty your bag and reset your country preference.</p> },
        ]}
      />
    </>
  );
}
