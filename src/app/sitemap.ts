import type { MetadataRoute } from "next";
import { allPages } from "@/content/pages";
import { canIndex, alternateUrls } from "@/lib/metadata";
import { readConfig } from "@/lib/env";
export default function sitemap(): MetadataRoute.Sitemap {
  const { origin, indexing } = readConfig();
  if (!indexing) return [];
  return allPages
    .filter(canIndex)
    .map((p) => ({
      url: `${origin}/${p.locale}${p.path}`,
      ...(p.updatedAt ? { lastModified: p.updatedAt } : {}),
      alternates: { languages: alternateUrls(p.locale, p.id, origin) },
    }));
}
