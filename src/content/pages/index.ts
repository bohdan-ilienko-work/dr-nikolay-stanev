import bg from "./bg.json";
import ru from "./ru.json";
import en from "./en.json";
import fr from "./fr.json";
import type { Locale, RouteId } from "../routes";
import type { PageContent } from "../types";
const pages: Record<Locale, PageContent[]> = {
  bg: bg as PageContent[],
  ru: ru as PageContent[],
  en: en as PageContent[],
  fr: fr as PageContent[],
};
export const allPages = Object.values(pages).flat();
export function getPage(locale: Locale, id: RouteId | string): PageContent {
  const page = pages[locale].find((item) => item.id === id);
  if (!page) throw new Error("Unknown page ID");
  return page;
}
