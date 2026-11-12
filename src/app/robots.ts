import type { MetadataRoute } from "next";
import { readConfig } from "@/lib/env";
export default function robots(): MetadataRoute.Robots {
  const c = readConfig();
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(c.indexing ? { sitemap: `${c.origin}/sitemap.xml` } : {}),
  };
}
