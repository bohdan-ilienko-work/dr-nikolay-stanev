import type { Metadata } from "next";
import {
  locales,
  routeById,
  type Locale,
  type RouteId,
} from "@/content/routes";
import type { PageContent } from "@/content/types";
import { getPage } from "@/content/pages";
import { readConfig } from "./env";
export function canIndex(page: PageContent) {
  return (
    readConfig().indexing &&
    !!routeById(page.id)?.indexable &&
    page.status === "published" &&
    page.medicalReviewStatus !== "pending"
  );
}
export function alternateUrls(
  locale: Locale,
  id: RouteId,
  origin = readConfig().origin,
) {
  const path = routeById(id)!.path;
  const approved = locales.filter((l) => canIndex(getPage(l, id)));
  if (!approved.includes(locale)) return {};
  return Object.fromEntries([
    ...approved.map((l) => [l, `${origin}/${l}${path}`]),
    ...(approved.includes("bg") ? [["x-default", `${origin}/bg${path}`]] : []),
  ]);
}
export function pageMetadata(page: PageContent): Metadata {
  const config = readConfig();
  const path = `/${page.locale}${page.path}`;
  const url = `${config.origin}${path}`;
  const index = canIndex(page);
  return {
    metadataBase: new URL(config.origin),
    title: { absolute: page.title },
    description: page.description,
    alternates: {
      canonical: url,
      languages: alternateUrls(page.locale, page.id),
    },
    robots: config.indexing
      ? { index, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "Dr. Nikolay Stanev",
      locale: ({ bg: "bg_BG", ru: "ru_RU", en: "en_GB", fr: "fr_FR" } as const)[
        page.locale
      ],
      title: page.h1,
      description: page.description,
      url,
      images: [
        {
          url: `/og/${page.locale}/${page.id}`,
          width: 1200,
          height: 630,
          alt: page.h1,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.h1,
      description: page.description,
      images: [`/og/${page.locale}/${page.id}`],
    },
  };
}
