import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/content/PageIntro";
import { SizeTable } from "@/components/product/SizeTable";
import { ALPHA_GUIDE, HOW_TO_MEASURE, WAIST_GUIDE } from "@/data/size-guide";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "Find your MASAL size: waist sizes for jeans and XS–XXL for sets, with guidance on how to measure.",
  alternates: { canonical: "/size-guide" },
};

export default function SizeGuidePage() {
  return (
    <>
      <PageIntro eyebrow="Fit" title="Size guide" path="/size-guide" intro="Measurements are indicative body measurements in centimetres. Each product page also describes how that particular silhouette fits." />
      <div className="container-luxe grid grid-cols-1 gap-16 pb-28 md:grid-cols-2 md:gap-20 md:pb-40">
        <section aria-labelledby="jeans-h">
          <h2 id="jeans-h" className="font-display mb-8 text-[2rem]">Jeans</h2>
          <SizeTable guide={WAIST_GUIDE} />
          <p className="mt-6 text-[13.5px] leading-relaxed text-muted">
            Jeans are sized by waist in inches. Our <Link href="/journal/how-to-choose-the-right-jean-fit" className="link-underline text-espresso">fit guide</Link> explains the differences between our straight, relaxed, slim, wide and tailored cuts.
          </p>
        </section>
        <section aria-labelledby="sets-h">
          <h2 id="sets-h" className="font-display mb-8 text-[2rem]">Sets</h2>
          <SizeTable guide={ALPHA_GUIDE} />
          <p className="mt-6 text-[13.5px] leading-relaxed text-muted">Tops and bottoms of a set are sold together in the same size.</p>
        </section>
        <section aria-labelledby="measure-h" className="md:col-span-2">
          <h2 id="measure-h" className="font-display mb-8 text-[2rem]">How to measure</h2>
          <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_TO_MEASURE.map((m) => (
              <div key={m.term} className="border-t border-line pt-5">
                <dt className="label">{m.term}</dt>
                <dd className="mt-3 text-[14px] leading-relaxed text-muted">{m.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-12 text-[14px] text-muted">
            Between sizes or unsure? <Link href="/contact" className="link-underline text-espresso">Contact us</Link> for personal fit advice.
          </p>
        </section>
      </div>
    </>
  );
}
