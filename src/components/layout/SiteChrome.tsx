"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides the site header, footer and bag drawer on the pre-launch screen. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return usePathname() === "/launch" ? null : <>{children}</>;
}
