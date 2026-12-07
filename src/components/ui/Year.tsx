"use client";

import { useEffect, useState } from "react";

/** Current year, refreshed on the client so prerendered HTML never goes stale. */
export function Year({ fallback = 2026 }: { fallback?: number }) {
  const [year, setYear] = useState(fallback);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <span>{year}</span>;
}
