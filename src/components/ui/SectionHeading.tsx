import Link from "next/link";
import { ArrowRight } from "./Icons";
import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, href, cta, className = "", id }: { eyebrow?: string; title: string; href?: string; cta?: string; className?: string; id?: string }) {
  return (
    <Reveal className={`mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between ${className}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-3 text-bronze">{eyebrow}</p>}
        <h2 id={id} className="heading text-[clamp(1.35rem,calc(1.6vw+0.5rem),2.4rem)]">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="label link-underline group inline-flex items-center gap-2 self-start md:text-[10.5px] md:self-auto">
          {cta ?? "View all"} <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
        </Link>
      )}
    </Reveal>
  );
}
