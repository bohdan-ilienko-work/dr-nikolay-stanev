import {
  CONSENT_COOKIE,
  CONSENT_DAYS,
  LANG_COOKIE,
  cookieValue,
  isCurrentConsentVersion,
  parseConsent,
  type ConsentLocale,
} from "./registry";

export { LANG_COOKIE } from "./registry";
const languages = ["bg", "ru", "en", "fr"] as const;

/** Read a language choice only while its acknowledged preference permission is valid. */
export function getRememberedLocale(
  cookieHeader: string,
  now = Date.now(),
): ConsentLocale | null {
  const consent = parseConsent(cookieValue(cookieHeader, CONSENT_COOKIE), now);
  if (
    !isCurrentConsentVersion(consent) ||
    !consent.data?.logAcknowledged ||
    !consent.categories.includes("preferences")
  )
    return null;
  const value = cookieValue(cookieHeader, LANG_COOKIE);
  return value && (languages as readonly string[]).includes(value)
    ? (value as ConsentLocale)
    : null;
}

export function rememberedLocaleCookie(
  locale: ConsentLocale | null,
  secure: boolean,
): string {
  if (locale !== null && !(languages as readonly string[]).includes(locale))
    throw new Error("Unsupported locale");
  return `${LANG_COOKIE}=${locale || ""}; Max-Age=${locale ? CONSENT_DAYS * 86400 : 0}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}
