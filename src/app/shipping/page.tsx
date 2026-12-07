import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PolicyBody } from "@/components/content/PageIntro";
import { SHIPPING, formatMoney } from "@/lib/i18n/markets";

export const metadata: Metadata = {
  title: "Shipping",
  description: "BAGDATLI ships across the Netherlands, Europe and internationally. Delivery times, rates and complimentary shipping thresholds.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <>
      <PageIntro eyebrow="Client service" title="Shipping" path="/shipping" intro="Every order is carefully packed and shipped with tracking. Rates and delivery times are shown below and confirmed at checkout." />
      <PolicyBody
        sections={[
          {
            id: "rates",
            title: "Rates & delivery times",
            body: (
              <div className="not-prose overflow-x-auto overflow-y-hidden">
                <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-line-strong">
                      <th scope="col" className="py-3 pr-4 font-medium">Destination</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Standard</th>
                      <th scope="col" className="py-3 pr-4 font-medium">Complimentary from</th>
                      <th scope="col" className="py-3 font-medium">Delivery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(SHIPPING).map((s) => (
                      <tr key={s.label} className="border-b border-line">
                        <th scope="row" className="py-3 pr-4 font-normal">{s.label}</th>
                        <td className="py-3 pr-4 tabular-nums text-muted">{formatMoney(s.standard)}</td>
                        <td className="py-3 pr-4 tabular-nums text-muted">{s.freeFrom !== null ? formatMoney(s.freeFrom) : "—"}</td>
                        <td className="py-3 text-muted">{s.days}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          },
          {
            id: "processing",
            title: "Order processing",
            body: <p>Orders placed on business days before 14:00 CET are usually dispatched the same day; later orders are dispatched the next business day. You will receive a shipping confirmation with a tracking link as soon as your parcel leaves us.</p>,
          },
          {
            id: "duties",
            title: "Duties & taxes",
            body: (
              <>
                <p>Prices include VAT for deliveries within the European Union. For destinations outside the EU, import duties and local taxes may be charged by the destination country; where possible these are calculated and shown at checkout.</p>
                <p>Prices shown in currencies other than euro are indicative conversions. Your payment is processed in euro unless stated otherwise at checkout.</p>
              </>
            ),
          },
          {
            id: "tracking",
            title: "Tracking your order",
            body: (
              <p>
                Follow your parcel with the link in your shipping confirmation, or visit <Link href="/track-order">order tracking</Link>.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
