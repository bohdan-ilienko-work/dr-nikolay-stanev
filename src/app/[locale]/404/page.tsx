import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { isLocale } from "@/content/routes";
import { getMessages } from "@/messages";
import LocalizedNotFound from "../not-found";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const text = getMessages(locale);
  return {
    title: { absolute: `404 — ${text.brand}` },
    description: text.notFoundBody,
    robots: { index: false, follow: false },
    alternates: {},
  };
}

/** Technical route; proxy preserves the original address and sets HTTP 404. */
export default async function NotFoundPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return <LocalizedNotFound />;
}
