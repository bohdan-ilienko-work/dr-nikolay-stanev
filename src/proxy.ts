import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { getRoute, isLocale, type Locale } from "./content/routes";
import { getRememberedLocale } from "./lib/consent/language";

const intl = createMiddleware(routing);

function localizedNotFound(request: NextRequest, locale: Locale) {
  const target = new URL(request.url);
  target.pathname = `/${locale}/404`;
  target.search = "";
  return NextResponse.rewrite(target, { status: 404 });
}

export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const first = path.split("/")[1];
  // Unsupported language-like prefixes return a real 404 without a redirect.
  if (first && /^[a-z]{2}(?:-[A-Za-z]{2})?$/.test(first) && !isLocale(first)) {
    return localizedNotFound(request, "bg");
  }
  if (!first || !isLocale(first)) {
    const target = new URL(request.url);
    const preferred =
      getRememberedLocale(request.headers.get("cookie") || "") || "bg";
    target.pathname = `/${preferred}${path === "/" ? "" : path.replace(/\/$/, "")}`;
    const response = NextResponse.redirect(target, 307);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Vary", "Cookie");
    return response;
  }
  if (path.endsWith("/")) {
    const target = new URL(request.url);
    target.pathname = path.slice(0, -1);
    return NextResponse.redirect(target, 308);
  }
  const suffix = path.slice(first.length + 1);
  if (!getRoute(suffix)) return localizedNotFound(request, first);
  return intl(request);
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|og(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|.*\\..*).*)",
  ],
};
