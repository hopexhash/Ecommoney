import Link from "next/link";
import { JsonLd, breadcrumbLd } from "@/lib/seo";

export function Breadcrumbs({ items, className = "", tone = "dark" }: { items: { name: string; path: string }[]; className?: string; tone?: "dark" | "light" }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={className}>
        <ol className={`flex flex-wrap items-center gap-2 text-[11.5px] tracking-[0.06em] ${tone === "light" ? "text-ivory/75" : "text-muted"}`}>
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === items.length - 1 ? (
                <span aria-current="page" className={tone === "light" ? "text-ivory" : "text-espresso"}>{it.name}</span>
              ) : (
                <Link href={it.path} className="hover:underline hover:underline-offset-4">{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(items)} />
    </>
  );
}
