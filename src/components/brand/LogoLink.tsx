"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Link to the homepage. From other pages it navigates instantly; when the
 * visitor is already on the homepage, clicking reloads the page.
 */
export function LogoLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      aria-label="BAGDATLI — home"
      className="inline-flex items-center"
      onClick={(e) => {
        if (pathname === href && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
          e.preventDefault();
          window.location.reload();
        }
      }}
    >
      {children}
    </Link>
  );
}
