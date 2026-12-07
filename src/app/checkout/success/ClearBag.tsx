"use client";

import { useEffect } from "react";
import { useBag } from "@/components/store/store";

/** Empties the bag once a payment has been confirmed server-side. */
export function ClearBag() {
  const { clear } = useBag();
  useEffect(() => clear(), [clear]);
  return null;
}
