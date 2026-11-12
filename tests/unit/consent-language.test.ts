import { describe, expect, it } from "vitest";
import {
  getRememberedLocale,
  rememberedLocaleCookie,
  LANG_COOKIE,
} from "@/lib/consent/language";
import {
  CONSENT_COOKIE,
  CONSENT_TTL,
  CONSENT_REVISION,
  POLICY_VERSION,
  UI_VERSION,
} from "@/lib/consent/registry";

const now = Date.parse("2026-11-13T10:00:00Z");
const consent = {
  consentId: "1bac5139-2029-40ad-928e-cc6a5e208016",
  categories: ["necessary", "preferences"],
  revision: CONSENT_REVISION,
  consentTimestamp: new Date(now - 1000).toISOString(),
  data: {
    policyVersion: POLICY_VERSION,
    uiVersion: UI_VERSION,
    logAcknowledged: true,
  },
};
const header = (value: unknown = consent, locale = "en") =>
  `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}; ${LANG_COOKIE}=${locale}`;

describe("acknowledged remembered-language preference", () => {
  it("recognizes all four explicit choices without inventing a default cookie", () => {
    expect(getRememberedLocale("", now)).toBeNull();
    expect(getRememberedLocale(`${LANG_COOKIE}=en`, now)).toBeNull();
    for (const locale of ["bg", "ru", "en", "fr"] as const)
      expect(getRememberedLocale(header(consent, locale), now)).toBe(locale);
  });

  it("requires preferences and a successful current acknowledgement independently of analytics", () => {
    expect(
      getRememberedLocale(
        header({ ...consent, categories: ["necessary", "analytics"] }),
        now,
      ),
    ).toBeNull();
    expect(
      getRememberedLocale(
        header({
          ...consent,
          data: { ...consent.data, logAcknowledged: false },
        }),
        now,
      ),
    ).toBeNull();
    expect(
      getRememberedLocale(
        header({
          ...consent,
          categories: ["necessary", "preferences", "analytics"],
        }),
        now,
      ),
    ).toBe("en");
    expect(
      getRememberedLocale(
        header({
          ...consent,
          data: { ...consent.data, uiVersion: "obsolete" },
        }),
        now,
      ),
    ).toBeNull();
  });

  it("does not redirect using expired, revised or corrupted permission", () => {
    expect(
      getRememberedLocale(
        header({
          ...consent,
          consentTimestamp: new Date(now - CONSENT_TTL).toISOString(),
        }),
        now,
      ),
    ).toBeNull();
    expect(
      getRememberedLocale(
        header({ ...consent, revision: CONSENT_REVISION + 1 }),
        now,
      ),
    ).toBeNull();
    expect(
      getRememberedLocale(`${CONSENT_COOKIE}=%broken; ${LANG_COOKIE}=en`, now),
    ).toBeNull();
  });

  it("rejects unknown language values and route/header-like payloads", () => {
    for (const value of ["de", "EN", "/en", "en%0ASet-Cookie:bad", "%65%6e"])
      expect(getRememberedLocale(header(consent, value), now)).toBeNull();
    expect(() =>
      rememberedLocaleCookie("en; injected=1" as "en", true),
    ).toThrow();
  });

  it("writes host-only 180-day preferences and supports removal on withdrawal", () => {
    const cookie = rememberedLocaleCookie("fr", true);
    expect(cookie).toBe(
      `${LANG_COOKIE}=fr; Max-Age=15552000; Path=/; SameSite=Lax; Secure`,
    );
    expect(cookie).not.toContain("Domain=");
    expect(rememberedLocaleCookie("en", false)).not.toContain("Secure");
    expect(rememberedLocaleCookie(null, true)).toBe(
      `${LANG_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax; Secure`,
    );
  });
});
