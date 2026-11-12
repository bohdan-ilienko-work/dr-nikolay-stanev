import { afterEach, describe, expect, it, vi } from "vitest";
import { allPages, getPage } from "@/content/pages";
import { locales, routes } from "@/content/routes";
import { pageMetadata, alternateUrls } from "@/lib/metadata";
import { structuredData, safeJson } from "@/lib/jsonld";
import { readConfig } from "@/lib/env";
import { checkContent } from "@/lib/content-check";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
afterEach(() => vi.unstubAllEnvs());
describe("SEO and publication guard", () => {
  it("has 21 distinct pages in each locale and complete content", () => {
    expect(routes).toHaveLength(21);
    expect(allPages).toHaveLength(84);
    expect(
      checkContent({
        ...process.env,
        CONTENT_MODE: "preview",
        INDEXING_ENABLED: "false",
      }).errors,
    ).toEqual([]);
  });
  it.each(locales)(
    "%s metadata is unique and preview never creates draft hreflang",
    (locale) => {
      vi.stubEnv("INDEXING_ENABLED", "false");
      for (const route of routes) {
        const p = getPage(locale, route.id);
        const m = pageMetadata(p);
        expect(m.description).toBe(p.description);
        expect(m.alternates?.canonical).toBe(
          `http://localhost:3000/${locale}${p.path}`,
        );
        expect(m.robots).toEqual({ index: false, follow: false });
        expect(m.alternates?.languages).toEqual({});
        expect(alternateUrls(locale, route.id)).toEqual({});
      }
    },
  );
  it("preview sitemap is empty without localhost entries; robots allows reading noindex", () => {
    vi.stubEnv("INDEXING_ENABLED", "false");
    expect(sitemap()).toEqual([]);
    expect(robots()).toEqual({ rules: { userAgent: "*", allow: "/" } });
  });
  it("validates origin and publication mode", () => {
    for (const origin of [
      "http://localhost:3000",
      "https://example.test/path",
      "https://example.test?x=1",
      "not-a-url",
    ])
      expect(() =>
        readConfig({
          ...process.env,
          SITE_URL: origin,
          INDEXING_ENABLED: "true",
          CONTENT_MODE: "public",
        }),
      ).toThrow();
    expect(
      readConfig({
        ...process.env,
        SITE_URL: "https://example.test",
        INDEXING_ENABLED: "true",
        CONTENT_MODE: "public",
      }).origin,
    ).toBe("https://example.test");
  });
  it("public preflight refuses the actual unapproved site even with a valid domain", () => {
    const r = checkContent({
      ...process.env,
      SITE_URL: "https://example.test",
      INDEXING_ENABLED: "true",
      CONTENT_MODE: "public",
    });
    expect(r.errors).toContain("LEGAL_ENTITY: blocking content gap");
    expect(r.errors.some((e) => e.includes("publication approval"))).toBe(true);
  });
  it("a synthetic approved release has reciprocal self-referencing hreflang and excludes utility URLs", () => {
    vi.stubEnv("SITE_URL", "https://example.test");
    vi.stubEnv("INDEXING_ENABLED", "true");
    vi.stubEnv("CONTENT_MODE", "public");
    const saved = allPages.map((p) => ({
      status: p.status,
      medicalReviewStatus: p.medicalReviewStatus,
    }));
    try {
      allPages.forEach((p) => {
        p.status = "published";
        p.medicalReviewStatus =
          p.medicalReviewStatus === "pending"
            ? "approved"
            : p.medicalReviewStatus;
      });
      const map = sitemap();
      expect(map).toHaveLength(
        routes.filter((route) => route.indexable).length * locales.length,
      );
      expect(
        map.some((p) => /\/(appointment|cookies|privacy|legal)$/.test(p.url)),
      ).toBe(false);
      for (const locale of locales) {
        const page = getPage(locale, "endodontics");
        const alternates = alternateUrls(locale, "endodontics");
        expect(alternates).toEqual({
          bg: "https://example.test/bg/services/endodontics",
          ru: "https://example.test/ru/services/endodontics",
          en: "https://example.test/en/services/endodontics",
          fr: "https://example.test/fr/services/endodontics",
          "x-default": "https://example.test/bg/services/endodontics",
        });
        expect(pageMetadata(page).alternates?.canonical).toBe(
          `https://example.test/${locale}/services/endodontics`,
        );
        expect(
          map.find((item) =>
            item.url.endsWith(`/${locale}/services/endodontics`),
          )?.alternates?.languages,
        ).toEqual(alternates);
      }
    } finally {
      allPages.forEach((p, i) => Object.assign(p, saved[i]));
    }
  });
  it("keeps Person and Dentist separate and never serializes placeholders, offers, ratings, fabricated hours or events", () => {
    for (const p of allPages) {
      const data = structuredData(p);
      const json = JSON.stringify(data);
      expect(
        data["@graph"].find((n) => n["@type"] === "Person")?.["@id"],
      ).not.toBe(data["@graph"].find((n) => n["@type"] === "Dentist")?.["@id"]);
      expect(json).not.toMatch(
        /\[\[|AggregateRating|openingHours|Offer|Event|SearchAction|nikolay_stanev@/,
      );
      expect(JSON.parse(safeJson(data))).toEqual(data);
    }
  });
  it("escapes JSON-LD script breaking characters", () =>
    expect(
      safeJson({ name: "</script><script>alert(1)</script>" }),
    ).not.toContain("<"));
});
