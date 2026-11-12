import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CONSENT_TTL,
  cookieValue,
  getActiveCookieRegistry,
  getAnalyticsMode,
  isCurrentConsentVersion,
  parseConsent,
  parseTheme,
  themePreferenceCategories,
} from "@/lib/consent/registry";
import {
  AnalyticsAdapter,
  crossesAnalyticsBoundary,
  measuredRoute,
} from "@/lib/analytics/adapter";
import { consentDecisionSchema, MockConsentLogStore } from "@/lib/consent/log";
import { analyticsPageTitles } from "@/messages/analytics";
import { POST } from "@/app/api/consent/route";
import { withdrawLoadedAnalytics } from "@/lib/consent/withdrawal";

const now = Date.parse("2026-11-12T12:00:00Z");
const valid = {
  consentId: "1bac5139-2029-40ad-928e-cc6a5e208016",
  categories: ["necessary", "preferences"],
  revision: 1,
  consentTimestamp: new Date(now - 1000).toISOString(),
  data: { policyVersion: "1", uiVersion: "2", logAcknowledged: true },
};
const decision = {
  consentId: valid.consentId,
  policyVersion: "1",
  uiVersion: "2",
  locale: "bg",
  categories: { necessary: true, preferences: false, analytics: false },
  action: "reject",
};

afterEach(() => vi.unstubAllGlobals());

describe("loaded SDK withdrawal is independent of journal acknowledgement", () => {
  it("closes the gate, verifies the refusal and reloads without awaiting the journal", () => {
    const order: string[] = [];
    const adapter = {
      loaded: true,
      revoke: vi.fn(() => {
        order.push("disable-and-clear");
      }),
    };
    const result = withdrawLoadedAnalytics({
      adapter,
      persistRefusal: () => {
        order.push("verify-refusal-cookie");
        return true;
      },
      logDecision: () => {
        order.push("start-keepalive-log");
        return new Promise(() => {});
      },
      reloadDocument: () => {
        order.push("reload");
      },
    });
    expect(result).toBe(true);
    expect(order).toEqual([
      "disable-and-clear",
      "verify-refusal-cookie",
      "start-keepalive-log",
      "reload",
    ]);
    expect(adapter.revoke).toHaveBeenCalledWith(false);
  });

  it("still reloads after a rejected journal write", async () => {
    const reloadDocument = vi.fn();
    expect(
      withdrawLoadedAnalytics({
        adapter: { loaded: true, revoke: vi.fn() },
        persistRefusal: () => true,
        logDecision: () => Promise.reject(new Error("Journal unavailable")),
        reloadDocument,
      }),
    ).toBe(true);
    expect(reloadDocument).toHaveBeenCalledOnce();
    await Promise.resolve();
  });

  it("keeps the gate closed without restoring old permission if refusal storage fails", () => {
    const adapter = { loaded: true, revoke: vi.fn() };
    const logDecision = vi.fn();
    const reloadDocument = vi.fn();
    expect(
      withdrawLoadedAnalytics({
        adapter,
        persistRefusal: () => false,
        logDecision,
        reloadDocument,
      }),
    ).toBe(false);
    expect(adapter.revoke).toHaveBeenCalledWith(false);
    expect(logDecision).not.toHaveBeenCalled();
    expect(reloadDocument).not.toHaveBeenCalled();
  });
});

describe("consent validity and storage minimisation", () => {
  it("an informed theme choice grants preferences without implicitly granting analytics", () => {
    expect(themePreferenceCategories(null)).toEqual([
      "necessary",
      "preferences",
    ]);
    expect(
      themePreferenceCategories({
        ...valid,
        categories: ["necessary", "analytics"],
      }),
    ).toEqual(["necessary", "preferences", "analytics"]);
    expect(
      themePreferenceCategories(
        { ...valid, categories: ["necessary", "analytics"] },
        false,
      ),
    ).toEqual(["necessary", "preferences"]);
  });
  it("invalidates the earlier UI text without inventing a new policy approval", () => {
    expect(isCurrentConsentVersion(valid)).toBe(true);
    expect(
      isCurrentConsentVersion({
        ...valid,
        data: { ...valid.data, uiVersion: "1" },
      }),
    ).toBe(false);
  });
  it("uses the same maximum retention for permission and refusal", () => {
    expect(
      parseConsent(encodeURIComponent(JSON.stringify(valid)), now, 1)
        ?.consentId,
    ).toBe(valid.consentId);
    expect(
      parseConsent(
        JSON.stringify({ ...valid, categories: ["necessary"] }),
        now,
        1,
      ),
    ).not.toBeNull();
    expect(
      parseConsent(
        JSON.stringify({
          ...valid,
          consentTimestamp: new Date(now - CONSENT_TTL).toISOString(),
        }),
        now,
        1,
      ),
    ).toBeNull();
  });
  it("fails closed on corruption, unknown categories, future timestamps and policy revision changes", () => {
    expect(parseConsent("%broken", now, 1)).toBeNull();
    expect(parseConsent(JSON.stringify(valid), now, 2)).toBeNull();
    expect(
      parseConsent(
        JSON.stringify({ ...valid, categories: ["necessary", "advertising"] }),
        now,
        1,
      ),
    ).toBeNull();
    expect(
      parseConsent(
        JSON.stringify({
          ...valid,
          consentTimestamp: new Date(now + 1000).toISOString(),
        }),
        now,
        1,
      ),
    ).toBeNull();
  });
  it("does not accept malformed or expired theme records", () => {
    expect(
      parseTheme(JSON.stringify({ theme: "dark", expiresAt: now + 1000 }), now),
    ).toBe("dark");
    expect(
      parseTheme(JSON.stringify({ theme: "dark", expiresAt: now }), now),
    ).toBeNull();
    expect(
      parseTheme(
        JSON.stringify({ theme: "dark", expiresAt: now + CONSENT_TTL * 2 }),
        now,
      ),
    ).toBeNull();
    expect(parseTheme("dark", now)).toBeNull();
    expect(
      parseTheme(
        JSON.stringify({ theme: "invalid", expiresAt: now + 1000 }),
        now,
      ),
    ).toBeNull();
  });
  it("has no analytics category in disabled mode and matches cookie names exactly", () => {
    expect(getAnalyticsMode()).toBe("disabled");
    expect(
      getActiveCookieRegistry("disabled").map((item) => item.category),
    ).toEqual(["necessary", "preferences", "preferences"]);
    expect(getActiveCookieRegistry("mock")).toHaveLength(4);
    expect(
      cookieValue(
        "not_stanev_consent=bad; stanev_consent=good",
        "stanev_consent",
      ),
    ).toBe("good");
  });
});

describe("analytics gate and payload allowlist", () => {
  it("only measures the five broad routes and strips query strings and hashes", () => {
    expect(measuredRoute("/fr/contact?name=never-send#phone")?.path).toBe(
      "/fr/contact",
    );
    expect(measuredRoute("/ru/services/endodontics")).toBeNull();
    expect(measuredRoute("/bg/appointment?intent=course")).toBeNull();
    expect(measuredRoute("/en/children")).toBeNull();
    expect(measuredRoute("/de/about")).toBeNull();
    expect(
      crossesAnalyticsBoundary("/en/about", "/en/services/endodontics"),
    ).toBe(true);
    expect(crossesAnalyticsBoundary("/bg/about", "/fr/contact")).toBe(false);
  });
  it("drops pre-consent events, de-duplicates page views and stops after revocation", () => {
    const target: {
      __stanevMockEvents?: { name: string; params: Record<string, string> }[];
      dispatchEvent: ReturnType<typeof vi.fn>;
    } = { dispatchEvent: vi.fn() };
    vi.stubGlobal("window", target);
    vi.stubGlobal("document", {
      referrer: "https://example.test/private?email=private",
      cookie: "",
    });
    vi.stubGlobal("location", {
      hostname: "localhost",
      pathname: "/bg",
      protocol: "http:",
    });
    const adapter = new AnalyticsAdapter("mock");
    adapter.pageView("/bg?name=private");
    adapter.track("contact_click", "hero");
    expect(target.__stanevMockEvents).toBeUndefined();
    adapter.allow("/bg?name=private");
    adapter.allow("/bg?name=second");
    adapter.track("contact_click", "hero");
    expect(target.__stanevMockEvents?.map((event) => event.name)).toEqual([
      "page_view",
      "contact_click",
    ]);
    expect(target.__stanevMockEvents?.[0].params).toEqual({
      language: "bg",
      page_type: "home",
      page_path: "/bg",
      page_title: analyticsPageTitles.bg.home,
      page_referrer: "https://example.test",
    });
    expect(JSON.stringify(target.__stanevMockEvents)).not.toContain("private");
    adapter.revoke(false);
    adapter.track("contact_click", "footer");
    expect(target.__stanevMockEvents).toHaveLength(2);
  });
  it("blocks real GA in preview, local origins and with an invalid measurement ID", () => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("location", {
      hostname: "www.example.test",
      protocol: "https:",
    });
    const preview = new AnalyticsAdapter("ga4", "G-TEST12345", false);
    preview.allow("/en");
    expect(preview.active).toBe(false);
    const invalid = new AnalyticsAdapter("ga4", "not-an-id", true);
    invalid.allow("/en");
    expect(invalid.active).toBe(false);
    vi.stubGlobal("location", { hostname: "localhost", protocol: "https:" });
    const local = new AnalyticsAdapter("ga4", "G-TEST12345", true);
    local.allow("/en");
    expect(local.active).toBe(false);
  });
});

describe("consent journal boundary", () => {
  it("rejects extra data rather than allowing personal information into a journal", () => {
    expect(consentDecisionSchema.safeParse(decision).success).toBe(true);
    for (const field of ["name", "email", "phone", "ip", "userAgent", "url"])
      expect(
        consentDecisionSchema.safeParse({ ...decision, [field]: "private" })
          .success,
      ).toBe(false);
  });
  it("mock transport acknowledges without creating an archive", async () => {
    const store = new MockConsentLogStore();
    expect(
      await store.append({
        ...consentDecisionSchema.parse(decision),
        serverTime: new Date(now).toISOString(),
      }),
    ).toEqual({ accepted: true, mode: "mock" });
    expect(Object.keys(store)).toEqual([]);
  });
  it("requires same-origin requests and validates the body", async () => {
    const request = (body: unknown, origin = "http://localhost:3000") =>
      new Request("http://localhost:3000/api/consent", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    expect((await POST(request(decision, "https://other.test"))).status).toBe(
      403,
    );
    expect(
      (await POST(request({ ...decision, email: "private@example.test" })))
        .status,
    ).toBe(400);
    const accepted = await POST(request(decision));
    expect(accepted.status).toBe(200);
    expect(await accepted.json()).toEqual({ accepted: true, mode: "mock" });
  });
});
