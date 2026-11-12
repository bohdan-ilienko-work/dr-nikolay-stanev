"use client";
import { useLocale } from "next-intl";
import { isLocale } from "@/content/routes";
import { getMessages } from "@/messages";
import { doctor } from "@/content/doctor";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const value = useLocale();
  const t = getMessages(isLocale(value) ? value : "bg");
  return (
    <div className="container">
      <div className="status-page">
        <h1>{t.errorTitle}</h1>
        <p>{t.errorBody}</p>
        <div className="actions">
          <button className="button" onClick={reset}>
            {t.retry}
          </button>
          <a className="text-link" href={doctor.phoneHref}>
            {doctor.phone.value}
          </a>
        </div>
      </div>
    </div>
  );
}
