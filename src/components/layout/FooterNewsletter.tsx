"use client";

import { usePathname } from "next/navigation";
import { NewsletterForm } from "./NewsletterForm";

/** The homepage has its own newsletter section; avoid repeating it directly above. */
export function FooterNewsletter() {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <div>
        <p className="eyebrow mb-4 text-muted">MASAL</p>
        <p className="heading mb-3 text-[20px]">The new standard of everyday elegance</p>
        <p className="max-w-sm text-[13px] leading-relaxed text-muted">Premium European menswear: timeless denim and matching sets, designed to be worn beyond seasons.</p>
      </div>
    );
  }
  return (
    <div>
      <p className="eyebrow mb-4 text-muted">Newsletter</p>
      <p className="heading mb-3 text-[20px]">Enter the world of MASAL</p>
      <p className="mb-6 max-w-sm text-[13px] leading-relaxed text-muted">New collections, exclusive releases and stories from MASAL.</p>
      <NewsletterForm tone="dark" />
    </div>
  );
}
