"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startEditorialMotion } from "./editorial-motion";

/** Optional enhancement only: all page content remains in server-rendered HTML. */
export function EditorialMotion() {
  const pathname = usePathname();
  useEffect(() => startEditorialMotion(document, window), [pathname]);
  return null;
}
