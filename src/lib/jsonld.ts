import { bulgarianClinicAddress } from "@/content/locales/bg";
import { routeById, type Locale } from "@/content/routes";
import type { PageContent } from "@/content/types";
import { doctor } from "@/content/doctor";
import { clinic, addresses } from "@/content/clinic";
import { getMessages } from "@/messages";
import { readConfig } from "./env";
export function structuredData(page: PageContent) {
  const { origin } = readConfig();
  const url = `${origin}/${page.locale}${page.path}`;
  const t = getMessages(page.locale);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      url: origin,
      name: "Dr. Nikolay Stanev",
      inLanguage: ["bg", "ru", "en", "fr"],
    },
    {
      "@type": "Person",
      "@id": `${origin}/#doctor`,
      name: doctor.latinName.value,
      jobTitle: "Dentist",
      telephone: doctor.phone.value,
    },
    {
      "@type": "Dentist",
      "@id": `${clinic.canonicalUrl}#clinic`,
      name: "Dentiko",
      url: clinic.canonicalUrl,
      telephone: clinic.receptionPhones.value?.[0],
      address: {
        "@type": "PostalAddress",
        streetAddress: bulgarianClinicAddress.streetAddress,
        addressLocality: bulgarianClinicAddress.city,
        addressCountry: "BG",
      },
      description: addresses[page.locale],
    },
    {
      "@type":
        page.id === "about"
          ? "AboutPage"
          : page.id === "contact"
            ? "ContactPage"
            : "WebPage",
      "@id": `${url}#page`,
      url,
      name: page.h1,
      description: page.description,
      inLanguage: page.locale,
      isPartOf: { "@id": `${origin}/#website` },
      about: { "@id": `${origin}/#doctor` },
    },
  ];
  if (page.path) {
    const crumbs = [{ name: t.home, item: `${origin}/${page.locale}` }];
    const parent = page.path.startsWith("/services/")
      ? "services"
      : page.path.startsWith("/education/")
        ? "education"
        : page.path.startsWith("/children/")
          ? "children"
          : page.path.startsWith("/about/")
            ? "about"
            : null;
    if (parent)
      crumbs.push({
        name: t[parent],
        item: `${origin}/${page.locale}/${parent}`,
      });
    crumbs.push({ name: page.h1, item: url });
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumbs`,
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        ...c,
      })),
    });
  }
  if (routeById(page.id)?.kind === "service" || page.id === "children")
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: page.h1,
      description: page.intro,
      provider: { "@id": `${origin}/#doctor` },
      areaServed: { "@type": "City", name: "Varna" },
    });
  return { "@context": "https://schema.org", "@graph": graph };
}
export function safeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
export function localizedName(locale: Locale) {
  return locale === "bg" || locale === "ru"
    ? getMessages(locale).brand
    : "Dr. Nikolay Stanev";
}
