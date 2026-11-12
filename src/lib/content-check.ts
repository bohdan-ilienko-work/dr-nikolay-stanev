import { allPages } from "@/content/pages";
import { locales, routes, routeById } from "@/content/routes";
import { getMessages } from "@/messages";
import { placeholders } from "@/content/placeholders";
import { doctor } from "@/content/doctor";
import { clinic } from "@/content/clinic";
import { readConfig } from "./env";
export function checkContent(env: NodeJS.ProcessEnv = process.env) {
  const config = readConfig(env);
  const errors: string[] = [];
  const warnings: string[] = [];
  const referenceKeys = Object.keys(getMessages("en")).sort().join("|");
  for (const locale of locales) {
    if (Object.keys(getMessages(locale)).sort().join("|") !== referenceKeys)
      errors.push(`${locale}: UI translation keys differ`);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const headings = new Set<string>();
    for (const route of routes) {
      const pages = allPages.filter(
        (p) => p.locale === locale && p.id === route.id,
      );
      if (pages.length !== 1) {
        errors.push(`${locale}/${route.id}: expected one page`);
        continue;
      }
      const p = pages[0];
      for (const key of ["title", "description", "h1", "intro"] as const)
        if (!p[key]?.trim()) errors.push(`${locale}/${route.id}: empty ${key}`);
      if (p.path !== route.path)
        errors.push(`${locale}/${route.id}: route mismatch`);
      if (
        titles.has(p.title) ||
        descriptions.has(p.description) ||
        headings.has(p.h1)
      )
        errors.push(`${locale}/${route.id}: duplicate metadata or H1`);
      titles.add(p.title);
      descriptions.add(p.description);
      headings.add(p.h1);
      if (!p.sections.length)
        errors.push(`${locale}/${route.id}: missing substantive content`);
      for (const id of [
        ...p.relatedIds,
        ...p.faq.flatMap((f) => (f.linkId ? [f.linkId] : [])),
      ])
        if (!routeById(id))
          errors.push(`${locale}/${route.id}: broken related ID`);
      if (JSON.stringify(p).includes("TRANSLATION_MISSING"))
        errors.push(`${locale}/${route.id}: missing page translation`);
      if (p.medicalReviewStatus === "pending")
        warnings.push(`${locale}/${route.id}: clinical review pending`);
      if (
        config.contentMode === "public" &&
        (p.status !== "published" || p.medicalReviewStatus === "pending")
      )
        errors.push(`${locale}/${route.id}: publication approval incomplete`);
    }
  }
  if (config.contentMode === "public") {
    for (const p of placeholders.filter((p) => p.requiredForPublic))
      if (p.value === null) errors.push(`${p.key}: blocking content gap`);
    for (const [owner, facts] of [
      ["doctor", doctor],
      ["clinic", clinic],
    ] as const)
      for (const [key, fact] of Object.entries(facts))
        if (
          typeof fact === "object" &&
          fact !== null &&
          "approvedForPublic" in fact &&
          fact.value !== null &&
          !fact.approvedForPublic
        )
          errors.push(`${owner}.${key}: fact requires owner approval`);
  }
  return { errors, warnings, pages: allPages.length };
}
