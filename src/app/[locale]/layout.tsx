import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { isLocale, locales } from "@/content/routes";
import { getMessages } from "@/messages";
import { ConsentController, ConsentThemeScript } from "@/components/consent";
import { SiteHeader } from "@/components/layout";
import { SiteFooter } from "@/components/footer";
import { AppointmentModalController } from "@/components/appointment/AppointmentModalController";
import { doctor } from "@/content/doctor";
import { EditorialMotion } from "@/components/motion/EditorialMotion";
import { ThemeMotion } from "@/components/motion/ThemeMotion";
import "../globals.css";
import "../../styles/motion.css";
const sans = localFont({
  src: "../../../public/fonts/Manrope-Variable.woff2",
  display: "swap",
  variable: "--font-sans",
  weight: "400 700",
});
const serif = localFont({
  src: "../../../public/fonts/PlayfairDisplay-Variable.woff2",
  display: "swap",
  variable: "--font-serif",
  weight: "400 600",
});
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = getMessages(locale);
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable}`}
    >
      <head>
        <ConsentThemeScript />
      </head>
      <body>
        <NextIntlClientProvider>
          <ConsentController locale={locale}>
            <ThemeMotion />
            <EditorialMotion />
            <a className="skip-link" href="#main-content">
              {t.skip}
            </a>
            <SiteHeader locale={locale} />
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
            <SiteFooter locale={locale} />
            <AppointmentModalController
              locale={locale}
              recipient={doctor.email.value}
            />
            <noscript>
              <style>
                {
                  "@layer base{.faq-answer[hidden]{display:block!important}}.faq-question{pointer-events:none}"
                }
              </style>
            </noscript>
          </ConsentController>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
