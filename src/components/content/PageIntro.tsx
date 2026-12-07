import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

/** Shared header for editorial / policy pages. */
export function PageIntro({ eyebrow, title, intro, path, crumb, children }: { eyebrow?: string; title: string; intro?: ReactNode; path: string; crumb?: string; children?: ReactNode }) {
  return (
    <header className="container-luxe pt-page pb-12 md:pb-20">
      <Breadcrumbs className="mb-10" items={[{ name: "Home", path: "/" }, { name: crumb ?? title, path }]} />
      <div className="max-w-3xl">
        {eyebrow && <p className="eyebrow mb-5 text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[1.02]">{title}</h1>
        {intro && <div className="mt-6 max-w-2xl text-[15.5px] leading-[1.85] text-muted">{intro}</div>}
        {children}
      </div>
    </header>
  );
}

/** Two-column policy layout: sticky table of contents + prose. */
export function PolicyBody({ sections, updated }: { sections: { id: string; title: string; body: ReactNode }[]; updated?: string }) {
  return (
    <div className="container-luxe grid grid-cols-[minmax(0,1fr)] gap-12 pb-28 md:grid-cols-[220px_minmax(0,1fr)] md:gap-20 md:pb-40">
      <nav aria-label="On this page" className="hidden md:block">
        <ul className="sticky top-[calc(var(--header-h)+2rem)] space-y-3 text-[12.5px]">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-muted hover:text-espresso">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="prose-luxe max-w-2xl">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{s.title}</h2>
            {s.body}
          </section>
        ))}
        {updated && <p className="mt-16 text-[12px] text-muted">Last updated: {updated}</p>}
      </div>
    </div>
  );
}
