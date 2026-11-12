import { getRequestConfig } from "next-intl/server";
import { isLocale } from "@/content/routes";
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : "bg";
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: "Europe/Sofia",
  };
});
