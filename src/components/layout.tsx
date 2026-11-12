"use client";
import { languageNames } from "@/messages/language";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { getMessages } from "@/messages";
import { locales, routeById, routes, type Locale } from "@/content/routes";
import { doctor } from "@/content/doctor";
import { ThemeSwitcher } from "./consent";
import { Arrow, Phone } from "./ui";
import { Wordmark } from "./brand";
import { LocaleFlag } from "./locale-flag";
import { LanguageLink, LanguageChoiceNotice } from "./language-link";

export function FooterLocaleLinks({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const pathname = usePathname();
  const suffix = pathname.replace(/^\/(bg|ru|en|fr)(?=\/|$)/, "");
  return (
    <nav className="footer-languages" aria-label={t.language}>
      <LanguageChoiceNotice locale={locale} />
      {locales.map((l) => (
        <LanguageLink href={`/${l}${suffix}`} locale={l} key={l}>
          <LocaleFlag locale={l} />
          {languageNames[l]}
        </LanguageLink>
      ))}
    </nav>
  );
}
export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = getMessages(locale);
  const path = pathname.replace(/^\/(bg|ru|en|fr)(?=\/|$)/, "");
  return (
    <details
      className="locale-switcher"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={t.language}>
        <LocaleFlag locale={locale} />
        {locale.toUpperCase()}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4 3 3 3-3" fill="none" stroke="currentColor" />
        </svg>
      </summary>
      <div className="locale-options">
        <LanguageChoiceNotice locale={locale} />
        {locales.map((l) => (
          <LanguageLink
            href={`/${l}${path}`}
            locale={l}
            current={l === locale}
            key={l}
          >
            <LocaleFlag locale={l} />
            {languageNames[l]}
          </LanguageLink>
        ))}
      </div>
    </details>
  );
}
function ServicesMenu({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <details
      className="services-dropdown nav-dropdown"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        {t.services}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4 3 3 3-3" fill="none" stroke="currentColor" />
        </svg>
      </summary>
      <div className="nav-dropdown-menu">
        <a href={`/${locale}/services`} className="nav-dropdown-intro">
          {t.exploreServices}
          <Arrow size={17} />
        </a>
        {routes
          .filter((r) => r.kind === "service" || r.kind === "children")
          .map((route) => (
            <a href={`/${locale}${route.path}`} key={route.id}>
              {t[route.titleKey as keyof typeof t] as string}
            </a>
          ))}
        <div className="nav-dropdown-patients">
          <a href={`/${locale}/first-visit`}>{t.firstVisit}</a>
          <a href={`/${locale}/faq`}>{t.faq}</a>
        </div>
      </div>
    </details>
  );
}
function AboutMenu({ locale, pathname }: { locale: Locale; pathname: string }) {
  const t = getMessages(locale);
  return (
    <details
      className="about-dropdown nav-dropdown"
      data-current={
        pathname.startsWith(`/${locale}/about`) ? "true" : undefined
      }
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>
        {t.about}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4 3 3 3-3" fill="none" stroke="currentColor" />
        </svg>
      </summary>
      <div className="nav-dropdown-menu">
        <a
          href={`/${locale}/about`}
          aria-current={pathname === `/${locale}/about` ? "page" : undefined}
        >
          {t.about}
        </a>
        <a
          href={`/${locale}/about/qualifications`}
          aria-current={
            pathname === `/${locale}/about/qualifications` ? "page" : undefined
          }
        >
          {t.qualifications}
        </a>
      </div>
    </details>
  );
}
export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const pathname = usePathname();
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ids = [
    "about",
    "services",
    "children",
    "education",
    "contact",
  ] as const;
  const close = () => {
    modal.current?.close();
    document.body.style.overflow = "";
    trigger.current?.focus();
  };
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Wordmark locale={locale} />
        <nav className="desktop-nav" aria-label={t.navLabel}>
          {ids.map((id) =>
            id === "about" ? (
              <AboutMenu locale={locale} pathname={pathname} key={id} />
            ) : id === "services" ? (
              <ServicesMenu locale={locale} key={id} />
            ) : (
              <a
                href={`/${locale}${routeById(id)!.path}`}
                aria-current={
                  pathname === `/${locale}${routeById(id)!.path}`
                    ? "page"
                    : undefined
                }
                key={id}
              >
                {t[id]}
              </a>
            ),
          )}
        </nav>
        <div className="header-tools">
          <LocaleSwitcher locale={locale} />
          <div className="header-theme">
            <ThemeSwitcher locale={locale} />
          </div>
          <a
            href={`/${locale}/appointment`}
            className="button header-appointment"
            data-analytics="appointment_cta_click"
            data-placement="header"
          >
            {t.appointment}
            <Arrow size={17} />
          </a>
          <a
            className="mobile-call"
            href={doctor.phoneHref}
            aria-label={t.call}
          >
            <Phone />
          </a>
          <button
            ref={trigger}
            className="mobile-menu-trigger"
            onClick={() => {
              modal.current?.showModal();
              document.body.style.overflow = "hidden";
            }}
            aria-label={t.menu}
            aria-haspopup="dialog"
          >
            <svg
              width="24"
              height="20"
              viewBox="0 0 24 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 6h20M2 14h20"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
          </button>
        </div>
        <dialog
          className="mobile-dialog"
          ref={modal}
          aria-label={t.menu}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          onClose={() => {
            document.body.style.overflow = "";
            trigger.current?.focus();
          }}
        >
          <div className="mobile-top">
            <Wordmark locale={locale} />
            <button
              className="mobile-menu-trigger"
              onClick={close}
              aria-label={t.close}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 22 22"
                aria-hidden="true"
              >
                <path
                  d="m4 4 14 14M18 4 4 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
            </button>
          </div>
          <nav className="mobile-nav" aria-label={t.navLabel}>
            {[
              "about",
              "qualifications",
              ...ids.filter((id) => id !== "about"),
              "first-visit",
              "faq",
            ].map((id) => {
              const route = routeById(id)!;
              return (
                <a
                  key={id}
                  onClick={close}
                  href={`/${locale}${route.path}`}
                  data-subnav={id === "qualifications" ? "true" : undefined}
                >
                  {t[route.titleKey as keyof typeof t] as string}
                  <Arrow diagonal size={19} />
                </a>
              );
            })}
          </nav>
          <div className="mobile-controls">
            <div className="mobile-languages" aria-label={t.language}>
              <LanguageChoiceNotice locale={locale} />
              {locales.map((l) => (
                <LanguageLink
                  href={`/${l}${pathname.replace(/^\/(bg|ru|en|fr)(?=\/|$)/, "")}`}
                  key={l}
                  locale={l}
                >
                  <LocaleFlag locale={l} />
                  {languageNames[l]}
                </LanguageLink>
              ))}
            </div>
            <ThemeSwitcher locale={locale} />
            <a
              href={`/${locale}/appointment`}
              className="button"
              onClick={close}
            >
              {t.appointment}
              <Arrow size={18} />
            </a>
            <a href={doctor.phoneHref} className="text-link">
              <Phone />
              {doctor.phone.value}
            </a>
          </div>
        </dialog>
      </div>
    </header>
  );
}
