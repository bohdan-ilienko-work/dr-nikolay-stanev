import { getMessages } from "@/messages";
import { CheshireMark } from "@/components/ui";
import "./globals.css";
export default function GlobalNotFound() {
  const t = getMessages("bg");
  return (
    <html lang="bg">
      <head>
        <meta name="robots" content="noindex,nofollow" />
        <title>404 — Dr. Nikolay Stanev</title>
      </head>
      <body>
        <main className="container">
          <div className="status-page">
            <CheshireMark />
            <p className="eyebrow">404</p>
            <h1>{t.notFoundTitle}</h1>
            <p>{t.notFoundBody}</p>
            <a className="button" href="/bg">
              {t.backHome}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
