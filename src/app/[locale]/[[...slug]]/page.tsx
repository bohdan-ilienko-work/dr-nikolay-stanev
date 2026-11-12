import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getPage } from "@/content/pages";
import { getRoute, isLocale, routes } from "@/content/routes";
import { getMessages } from "@/messages";
import { pageMetadata } from "@/lib/metadata";
import { structuredData, safeJson } from "@/lib/jsonld";
import { readConfig } from "@/lib/env";
import {
  HomePage,
  Breadcrumbs,
  PageHero,
  ServiceList,
  ContentSections,
  ContactDetails,
  ContactPanel,
  ContentAside,
  DoctorIntro,
  RelatedPages,
  VisitSteps,
  PlaceholderMedia,
  CourseSummary,
} from "@/components/sections";
import { FaqAccordion } from "@/components/interactive";
import { CheshireMark } from "@/components/ui";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { AppointmentComposer } from "@/components/appointment/AppointmentComposer";
import { doctor } from "@/content/doctor";
import {
  CookieRegistryTable,
  CookieSettingsButton,
} from "@/components/consent";
type Props = { params: Promise<{ locale: string; slug?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.map((r) => ({
    slug: r.path ? r.path.slice(1).split("/") : [],
  }));
}
async function resolve(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const route = getRoute(slug?.length ? `/${slug.join("/")}` : "");
  if (!route) notFound();
  setRequestLocale(locale);
  return { locale, route, page: getPage(locale, route.id) };
}
export async function generateMetadata({ params }: Props) {
  const { page } = await resolve(params);
  return pageMetadata(page);
}
export default async function Page({ params }: Props) {
  const { locale, route, page } = await resolve(params);
  const t = getMessages(locale);
  const config = readConfig();
  const schema = (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(structuredData(page)) }}
    />
  );
  if (route.id === "home")
    return (
      <>
        {schema}
        <HomePage locale={locale} page={page} />
      </>
    );
  const policy = route.kind === "policy";
  return (
    <>
      {schema}
      <div className={`container${policy ? " policy-page" : ""}`}>
        <Breadcrumbs locale={locale} page={page} />
        <PageHero
          locale={locale}
          page={page}
          actions={
            route.kind === "service" ||
            route.kind === "children" ||
            route.kind === "event" ||
            route.kind === "course"
          }
        />
        {policy && config.contentMode === "preview" && (
          <p className="gap-note policy-draft">{t.policyDraft}</p>
        )}
        {route.kind === "catalog" && (
          <div style={{ marginBottom: 64 }}>
            <ServiceList locale={locale} />
          </div>
        )}
        {route.kind === "contact" && <ContactDetails locale={locale} />}
        {route.kind === "visit" && (
          <section
            className="section soft-band"
            style={{ padding: 32, marginBottom: 48 }}
          >
            <VisitSteps locale={locale} />
          </section>
        )}
        {route.kind === "education" && <CourseSummary locale={locale} />}
        {route.kind === "children" && (
          <div style={{ color: "var(--accent)", marginBottom: 32 }}>
            <CheshireMark />
          </div>
        )}
        {route.kind === "appointment" && (
          <div className="content-with-aside">
            <div>
              {config.inquiryMode === "mock" ? (
                <InquiryForm locale={locale} mode="mock" />
              ) : (
                <AppointmentComposer
                  locale={locale}
                  recipient={doctor.email.value}
                />
              )}
            </div>
            <ContentAside locale={locale} />
          </div>
        )}
        {route.kind === "about" ? (
          <div className="content-with-aside">
            <ContentSections sections={page.sections} locale={locale} />
            <div>
              <PlaceholderMedia locale={locale} portrait />
            </div>
          </div>
        ) : (
          page.sections.length > 0 && (
            <div
              className={
                policy ||
                route.kind === "faq" ||
                route.kind === "appointment" ||
                route.kind === "catalog" ||
                route.kind === "contact"
                  ? ""
                  : "content-with-aside"
              }
            >
              <ContentSections sections={page.sections} locale={locale} />
              {!policy &&
                !["faq", "appointment", "catalog", "contact"].includes(
                  route.kind,
                ) && <ContentAside locale={locale} />}
            </div>
          )
        )}
        {route.id === "cookies" && (
          <section className="section">
            <CookieRegistryTable locale={locale} />
            <div style={{ marginTop: 24 }}>
              <CookieSettingsButton
                locale={locale}
                className="button secondary"
              />
            </div>
          </section>
        )}
        {page.faq.length > 0 && (
          <section className="section faq-layout">
            <div>
              <p className="eyebrow">FAQ</p>
              <h2>{t.faqTitle}</h2>
            </div>
            <FaqAccordion locale={locale} items={page.faq} />
          </section>
        )}
        {(route.kind === "service" || route.kind === "children") && (
          <div className="section page-divider">
            <DoctorIntro locale={locale} compact />
          </div>
        )}
        <RelatedPages locale={locale} ids={page.relatedIds} />
        {!policy &&
          route.kind !== "contact" &&
          route.kind !== "appointment" && <ContactPanel locale={locale} />}
      </div>
    </>
  );
}
