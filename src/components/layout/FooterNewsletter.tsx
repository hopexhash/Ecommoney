"use client";

import { usePathname } from "next/navigation";
import { NewsletterForm } from "./NewsletterForm";

/** The homepage has its own newsletter section; avoid repeating it directly above. */
export function FooterNewsletter() {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <div>
        <p className="eyebrow mb-4 text-ivory/65">BAGDATLI</p>
        <p className="heading mb-3 text-[20px]">A legacy of elegance</p>
        <p className="max-w-sm text-[13px] leading-relaxed text-ivory/65">A style that transcends seasons. An identity that transcends trends. Timeless denim and matching sets with refined silhouettes and considered details.</p>
      </div>
    );
  }
  return (
    <div>
      <p className="eyebrow mb-4 text-ivory/65">Newsletter</p>
      <p className="heading mb-3 text-[20px]">Enter the world of BAGDATLI</p>
      <p className="mb-6 max-w-sm text-[13px] leading-relaxed text-ivory/65">New collections, exclusive releases and stories from BAGDATLI.</p>
      <NewsletterForm tone="light" />
    </div>
  );
}
