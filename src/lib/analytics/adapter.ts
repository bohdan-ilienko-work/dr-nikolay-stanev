import { analyticsPageTitles } from "@/messages/analytics";
import type { AnalyticsMode, ConsentLocale } from "../consent/registry";

export type AnalyticsEventName =
  | "page_view"
  | "contact_click"
  | "directions_click"
  | "appointment_cta_click"
  | "course_interest";
export type GeneralPageType =
  "home" | "about" | "services" | "contact" | "education";
export type Placement = "header" | "hero" | "content" | "footer" | "mobile";
export type AnalyticsEvent = {
  name: AnalyticsEventName;
  params: {
    language: ConsentLocale;
    page_type: GeneralPageType;
    placement?: Placement;
    page_path?: string;
    page_location?: string;
    page_title?: string;
    page_referrer?: string;
  };
};

const PAGE_TYPES: Record<string, GeneralPageType> = {
  "": "home",
  "/about": "about",
  "/services": "services",
  "/contact": "contact",
  "/education": "education",
};
function safeReferrer(): string {
  try {
    return document.referrer ? new URL(document.referrer).origin : "";
  } catch {
    return "";
  }
}

export function measuredRoute(path: string): {
  locale: ConsentLocale;
  pageType: GeneralPageType;
  path: string;
  title: string;
} | null {
  const clean = path.split(/[?#]/, 1)[0].replace(/\/$/, "");
  const match = /^\/(bg|ru|en|fr)(.*)$/.exec(clean);
  if (!match) return null;
  const pageType = PAGE_TYPES[match[2]];
  if (!pageType) return null;
  const locale = match[1] as ConsentLocale;
  return {
    locale,
    pageType,
    path: `/${locale}${match[2]}`,
    title: analyticsPageTitles[locale][pageType],
  };
}

export function crossesAnalyticsBoundary(from: string, to: string): boolean {
  return Boolean(measuredRoute(from)) !== Boolean(measuredRoute(to));
}

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __stanevMockEvents?: AnalyticsEvent[];
  [key: `ga-disable-${string}`]: boolean;
};

export function clearAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const names = document.cookie
    .split(";")
    .map((part) => part.trim().split("=")[0])
    .filter((name) => /^_ga(?:_|$)/.test(name));
  const host = location.hostname.split(".");
  const domains = [
    "",
    ...host
      .map((_, index) => host.slice(index).join("."))
      .filter((domain) => domain.includes(".")),
  ];
  const segments = location.pathname.split("/").filter(Boolean);
  const paths = [
    "/",
    ...segments.map((_, index) => `/${segments.slice(0, index + 1).join("/")}`),
  ];
  for (const name of names)
    for (const domain of domains)
      for (const path of paths) {
        document.cookie = `${name}=; Max-Age=0; Path=${path}; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
        if (domain)
          document.cookie = `${name}=; Max-Age=0; Path=${path}; Domain=.${domain}; SameSite=Lax`;
      }
}

export class AnalyticsAdapter {
  private allowed = false;
  private sdkLoaded = false;
  private lastPage = "";
  private currentPath = "";

  constructor(
    private mode: AnalyticsMode,
    private measurementId = "",
    private publicReady = false,
  ) {}

  get active() {
    return this.allowed;
  }
  get loaded() {
    return this.sdkLoaded;
  }

  suspend() {
    this.allowed = false;
  }

  allow(path: string) {
    this.currentPath = path;
    if (this.mode === "disabled" || !measuredRoute(path)) return;
    if (
      this.mode === "ga4" &&
      (!this.publicReady ||
        !/^G-[A-Z\d]{4,20}$/.test(this.measurementId) ||
        typeof location === "undefined" ||
        location.protocol !== "https:" ||
        /^(localhost|127\.|0\.)/.test(location.hostname))
    )
      return;
    this.allowed = true;
    if (this.mode === "ga4") this.loadSdk();
    this.pageView(path);
  }

  private loadSdk() {
    if (typeof window === "undefined") return;
    const target = window as unknown as AnalyticsWindow;
    target[`ga-disable-${this.measurementId}`] = false;
    if (this.sdkLoaded) return;
    target.dataLayer ??= [];
    target.gtag = (...args: unknown[]) => {
      target.dataLayer!.push(args);
    };
    target.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    target.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    target.gtag("js", new Date());
    const route = measuredRoute(this.currentPath)!;
    target.gtag("config", this.measurementId, {
      send_page_view: false,
      page_location: location.origin + route.path,
      page_referrer: safeReferrer(),
      page_title: route.title,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 15552000,
      cookie_update: false,
    });
    const script = document.createElement("script");
    script.id = "stanev-google-tag";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(this.measurementId)}`;
    script.onerror = () => {
      this.revoke(false);
    };
    document.head.appendChild(script);
    this.sdkLoaded = true;
  }

  pageView(path: string) {
    this.currentPath = path;
    const route = measuredRoute(path);
    if (!this.allowed || !route) {
      this.lastPage = "";
      return;
    }
    if (this.lastPage === route.path) return;
    this.lastPage = route.path;
    const referrer = safeReferrer();
    this.emit({
      name: "page_view",
      params: {
        language: route.locale,
        page_type: route.pageType,
        page_path: route.path,
        page_title: route.title,
        ...(referrer ? { page_referrer: referrer } : {}),
      },
    });
  }

  track(name: Exclude<AnalyticsEventName, "page_view">, placement: Placement) {
    const route = measuredRoute(this.currentPath);
    if (
      !this.allowed ||
      !route ||
      ![
        "contact_click",
        "directions_click",
        "appointment_cta_click",
        "course_interest",
      ].includes(name) ||
      !["header", "hero", "content", "footer", "mobile"].includes(placement)
    )
      return;
    this.emit({
      name,
      params: { language: route.locale, page_type: route.pageType, placement },
    });
  }

  private emit(event: AnalyticsEvent) {
    if (!this.allowed || typeof window === "undefined") return;
    const target = window as unknown as AnalyticsWindow;
    if (this.mode === "mock") {
      target.__stanevMockEvents ??= [];
      target.__stanevMockEvents.push(event);
      if (target.__stanevMockEvents.length > 100)
        target.__stanevMockEvents.shift();
      window.dispatchEvent(
        new CustomEvent("stanev:analytics", { detail: event }),
      );
    } else if (this.mode === "ga4") {
      const route = measuredRoute(this.currentPath);
      if (route)
        target.gtag?.("event", event.name, {
          ...event.params,
          page_location: location.origin + route.path,
          page_referrer: safeReferrer(),
          page_title: route.title,
        });
    }
  }

  revoke(reload = true) {
    this.allowed = false;
    this.lastPage = "";
    if (typeof window === "undefined") return;
    const target = window as unknown as AnalyticsWindow;
    if (this.measurementId) target[`ga-disable-${this.measurementId}`] = true;
    clearAnalyticsCookies();
    if (this.sdkLoaded && reload) location.reload();
  }

  beforeNavigation(nextPath: string) {
    const crosses = crossesAnalyticsBoundary(this.currentPath, nextPath);
    if (crosses) this.revoke(false);
    return crosses;
  }
}
