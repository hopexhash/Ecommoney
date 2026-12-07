import Link from "next/link";
import { ArrowRight } from "./Icons";
import { Reveal } from "./Reveal";

export function SectionHeading({ eyebrow, title, href, cta, className = "", id }: { eyebrow?: string; title: string; href?: string; cta?: string; className?: string; id?: string }) {
  return (
    <Reveal className={`mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between ${className}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-4 text-muted">{eyebrow}</p>}
        <h2 id={id} className="font-display text-[clamp(2.2rem,4.4vw,4rem)]">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="label link-underline group inline-flex items-center gap-2 self-start md:self-auto">
          {cta ?? "View all"} <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
        </Link>
      )}
    </Reveal>
  );
}
