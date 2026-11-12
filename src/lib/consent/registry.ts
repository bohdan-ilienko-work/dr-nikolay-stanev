export type ConsentLocale = "bg" | "ru" | "en" | "fr";
export type AnalyticsMode = "disabled" | "mock" | "ga4";
export type ThemeChoice = "light" | "dark" | "system";

export const CONSENT_COOKIE = "stanev_consent";
export const THEME_STORAGE_KEY = "stanev_theme";
export const LANG_COOKIE = "stanev_locale";
export const CONSENT_DAYS = 180;
export const CONSENT_TTL = CONSENT_DAYS * 24 * 60 * 60 * 1000;
export const POLICY_VERSION = "1";
export const UI_VERSION = "2";
export const CONSENT_REVISION = Math.max(
  1,
  Number(process.env.NEXT_PUBLIC_CONSENT_REVISION) || 1,
);

export function getAnalyticsMode(
  value = process.env.NEXT_PUBLIC_ANALYTICS_MODE,
): AnalyticsMode {
  return value === "mock" || value === "ga4" ? value : "disabled";
}

export const CookieRegistry = [
  {
    name: CONSENT_COOKIE,
    category: "necessary",
    provider: "site",
    storage: "cookie",
    days: CONSENT_DAYS,
  },
  {
    name: THEME_STORAGE_KEY,
    category: "preferences",
    provider: "site",
    storage: "localStorage",
    days: CONSENT_DAYS,
  },
  {
    name: LANG_COOKIE,
    category: "preferences",
    provider: "site",
    storage: "cookie",
    days: CONSENT_DAYS,
  },
  {
    name: "_ga, _ga_<container-id>",
    category: "analytics",
    provider: "Google",
    storage: "cookie",
    days: CONSENT_DAYS,
  },
] as const;

export function getActiveCookieRegistry(mode = getAnalyticsMode()) {
  return CookieRegistry.filter(
    (item) => item.category !== "analytics" || mode !== "disabled",
  );
}

export type StoredConsent = {
  consentId: string;
  categories: string[];
  revision: number;
  consentTimestamp: string;
  lastConsentTimestamp?: string;
  data?: {
    policyVersion?: string;
    uiVersion?: string;
    logAcknowledged?: boolean;
    logMode?: "mock" | "provider";
  };
};

export function isCurrentConsentVersion(
  consent: StoredConsent | null,
): consent is StoredConsent {
  return Boolean(
    consent &&
    consent.data?.policyVersion === POLICY_VERSION &&
    consent.data.uiVersion === UI_VERSION,
  );
}

export function themePreferenceCategories(
  consent: StoredConsent | null,
  analyticsAvailable = true,
): string[] {
  return [
    "necessary",
    "preferences",
    ...(analyticsAvailable && consent?.categories.includes("analytics")
      ? ["analytics"]
      : []),
  ];
}

export function parseConsent(
  value: string | null | undefined,
  now = Date.now(),
  revision = CONSENT_REVISION,
): StoredConsent | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(value));
    if (!parsed || typeof parsed !== "object") return null;
    const cookie = parsed as StoredConsent;
    const timestamp = Date.parse(
      cookie.lastConsentTimestamp || cookie.consentTimestamp,
    );
    if (
      !Array.isArray(cookie.categories) ||
      !cookie.categories.includes("necessary") ||
      cookie.categories.some(
        (category) =>
          !["necessary", "preferences", "analytics"].includes(category),
      )
    )
      return null;
    if (
      typeof cookie.consentId !== "string" ||
      !/^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(
        cookie.consentId,
      )
    )
      return null;
    if (
      cookie.revision !== revision ||
      !Number.isFinite(timestamp) ||
      timestamp > now ||
      now - timestamp >= CONSENT_TTL
    )
      return null;
    return cookie;
  } catch {
    return null;
  }
}

export function cookieValue(cookieHeader: string, name: string): string | null {
  const entry = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : null;
}

export function parseTheme(
  value: string | null,
  now = Date.now(),
): ThemeChoice | null {
  try {
    if (!value) return null;
    const parsed = JSON.parse(value) as {
      theme?: unknown;
      expiresAt?: unknown;
    };
    if (
      !["light", "dark", "system"].includes(String(parsed.theme)) ||
      typeof parsed.expiresAt !== "number"
    )
      return null;
    if (parsed.expiresAt <= now || parsed.expiresAt > now + CONSENT_TTL + 1000)
      return null;
    return parsed.theme as ThemeChoice;
  } catch {
    return null;
  }
}
