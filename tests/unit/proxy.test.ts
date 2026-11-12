import { describe, expect, it, vi } from "vitest";
vi.mock("next-intl/middleware", () => ({
  default: () => () => new Response(null),
}));
import { NextRequest } from "next/server";
import proxy from "../../src/proxy";

describe("localized routing and technical 404", () => {
  it.each(["localhost", "127.0.0.1"])(
    "uses a framework-valid absolute local404 target for %s",
    (host) => {
      const result = proxy(
        new NextRequest(`http://${host}:3001/ru/missing-service?intent=course`),
      );
      expect(result.status).toBe(404);
      expect(
        new URL(result.headers.get("x-middleware-rewrite")!).pathname,
      ).toBe("/ru/404");
      expect(new URL(result.headers.get("x-middleware-rewrite")!).search).toBe(
        "",
      );
      expect(result.headers.has("location")).toBe(false);
    },
  );
  it("gives unsupported locales a Bulgarian 404 without redirecting", () => {
    const result = proxy(new NextRequest("http://localhost:3001/de/about"));
    expect(result.status).toBe(404);
    expect(new URL(result.headers.get("x-middleware-rewrite")!).pathname).toBe(
      "/bg/404",
    );
  });
  it("keeps the technical 404 route out of the content registry while returning 404", () => {
    const result = proxy(new NextRequest("http://localhost:3001/fr/404"));
    expect(result.status).toBe(404);
    expect(new URL(result.headers.get("x-middleware-rewrite")!).pathname).toBe(
      "/fr/404",
    );
  });
  it.each([
    ["/", "/bg"],
    ["/about", "/bg/about"],
    ["/about/", "/bg/about"],
    ["/en/about/", "/en/about"],
    ["/services/endodontics/", "/bg/services/endodontics"],
  ])("normalises %s with one redirect to %s", (from, to) => {
    const result = proxy(new NextRequest(`http://localhost:3001${from}`));
    const localized = /^\/(bg|ru|en|fr)(\/|$)/.test(from);
    expect(result.status).toBe(localized ? 308 : 307);
    if (!localized) {
      expect(result.headers.get("cache-control")).toBe("private, no-store");
      expect(result.headers.get("vary")).toBe("Cookie");
    }
    expect(new URL(result.headers.get("location")!).pathname).toBe(to);
  });
});
