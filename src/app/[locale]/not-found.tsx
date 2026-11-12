import { getLocale } from "next-intl/server";
import { isLocale } from "@/content/routes";
import { getMessages } from "@/messages";
import { CheshireMark } from "@/components/ui";
export default async function NotFound() {
  const value = await getLocale();
  const locale = isLocale(value) ? value : "bg";
  const t = getMessages(locale);
  return (
    <div className="container">
      <div className="status-page">
        <CheshireMark />
        <p className="eyebrow">404</p>
        <h1>{t.notFoundTitle}</h1>
        <p>{t.notFoundBody}</p>
        <a className="button" href={`/${locale}`}>
          {t.backHome}
        </a>
      </div>
    </div>
  );
}
