import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ARTICLES } from "@/data/journal";
import { PageIntro } from "@/components/content/PageIntro";

export const metadata: Metadata = {
  title: "Journal",
  description: "The BAGDATLI Journal: notes on fit, denim care, matching sets and building a quiet-luxury wardrobe.",
  alternates: { canonical: "/journal" },
};

const fmt = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export default function JournalPage() {
  const [lead, ...rest] = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageIntro eyebrow="The Journal" title="Notes on dressing well" crumb="Journal" path="/journal" />
      <div className="container-luxe pb-28 md:pb-40">
        <Link href={`/journal/${lead.slug}`} className="group grid items-center gap-8 md:grid-cols-12 md:gap-12">
          <div className="img-zoom relative aspect-[16/11] bg-mist md:col-span-7">
            <Image src={lead.image.src} alt={lead.image.alt} fill preload sizes="(min-width:768px) 58vw, 100vw" className="object-cover" />
          </div>
          <div className="md:col-span-5">
            <p className="eyebrow text-muted">{lead.category} · {lead.readingTime} min read</p>
            <h2 className="font-display mt-4 text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.05] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{lead.title}</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted">{lead.excerpt}</p>
            <p className="mt-6 text-[12px] text-muted"><time dateTime={lead.date}>{fmt(lead.date)}</time></p>
          </div>
        </Link>
        <ul className="mt-24 grid gap-14 md:grid-cols-3 md:gap-6">
          {rest.map((a) => (
            <li key={a.slug}>
              <Link href={`/journal/${a.slug}`} className="group block">
                <div className="img-zoom relative aspect-[4/3] bg-mist">
                  <Image src={a.image.src} alt={a.image.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                </div>
                <p className="eyebrow mt-6 text-muted">{a.category} · {a.readingTime} min read</p>
                <h2 className="font-display mt-3 text-[28px] leading-tight group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{a.title}</h2>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{a.excerpt}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
