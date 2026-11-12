import { getMessages } from "@/messages";
import { routeById, type Locale, type RouteId } from "@/content/routes";
import { doctor } from "@/content/doctor";
import { addresses } from "@/content/clinic";
import { CookieSettingsButton } from "./consent";
import { CheshireMark } from "./ui";
import { FooterLocaleLinks } from "./layout";
import { Wordmark } from "./brand";
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const link = (id: RouteId) => (
    <a href={`/${locale}${routeById(id)!.path}`} key={id}>
      {t[routeById(id)!.titleKey as keyof typeof t] as string}
    </a>
  );
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Wordmark locale={locale} />
            <address>
              Dentiko
              <br />
              {addresses[locale]}
            </address>
            <a href={doctor.phoneHref} className="footer-phone">
              {doctor.phone.value}
            </a>
            <div style={{ marginTop: 20 }}>
              <CheshireMark />
            </div>
          </div>
          <div>
            <div className="footer-title">{t.patientNavigation}</div>
            <nav className="footer-links" aria-label={t.patientNavigation}>
              {(
                [
                  "about",
                  "services",
                  "children",
                  "first-visit",
                  "faq",
                  "contact",
                  "appointment",
                ] as RouteId[]
              ).map(link)}
            </nav>
          </div>
          <div>
            <div className="footer-title">{t.professionalNavigation}</div>
            <nav className="footer-links" aria-label={t.professionalNavigation}>
              {(["education", "broken-instrument-removal"] as RouteId[]).map(
                link,
              )}
            </nav>
          </div>
          <div>
            <div className="footer-title">{t.policyNavigation}</div>
            <nav className="footer-links" aria-label={t.policyNavigation}>
              {(["privacy", "cookies", "legal"] as RouteId[]).map(link)}
              <CookieSettingsButton locale={locale} className="cookie-footer" />
            </nav>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 · {t.rights}</span>
          <FooterLocaleLinks locale={locale} />
        </div>
      </div>
    </footer>
  );
}
