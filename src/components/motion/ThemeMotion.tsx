"use client";

import { useEffect } from "react";

/** Observe applied colours only; consent and theme persistence stay independent. */
export function ThemeMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let previous = root.getAttribute("data-theme");
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      clearTimeout(timeout);
      root.removeAttribute("data-theme-changing");
    };
    const observer = new MutationObserver(() => {
      const current = root.getAttribute("data-theme");
      if (current === previous) return;
      previous = current;
      clear();
      if (reduced.matches) return;
      // The initial palette is already applied by ConsentThemeScript before paint.
      root.setAttribute("data-theme-changing", "true");
      const token = getComputedStyle(root)
        .getPropertyValue("--motion-panel")
        .trim();
      const duration = token.endsWith("ms")
        ? parseFloat(token)
        : parseFloat(token) * 1000;
      // Cleanup is cosmetic and never gates selection, focus, or storage.
      timeout = setTimeout(
        clear,
        (Number.isFinite(duration) ? duration : 180) + 50,
      );
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const onReduced = () => {
      if (reduced.matches) clear();
    };
    reduced.addEventListener("change", onReduced);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", onReduced);
      clear();
    };
  }, []);
  return null;
}
