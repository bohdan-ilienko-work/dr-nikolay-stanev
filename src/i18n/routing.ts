import { defineRouting } from "next-intl/routing";
import { locales } from "@/content/routes";
export const routing = defineRouting({
  locales,
  defaultLocale: "bg",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
});
