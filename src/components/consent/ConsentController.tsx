"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider } from "next-themes";
import { usePathname } from "next/navigation";
import Link, { type LinkProps } from "next/link";
import type * as CookieConsentType from "vanilla-cookieconsent";
import {
  AnalyticsAdapter,
  type AnalyticsEventName,
  type Placement,
} from "@/lib/analytics/adapter";
import {
  CONSENT_COOKIE,
  LANG_COOKIE,
  CONSENT_DAYS,
  CONSENT_REVISION,
  CONSENT_TTL,
  POLICY_VERSION,
  THEME_STORAGE_KEY,
  UI_VERSION,
  cookieValue,
  getActiveCookieRegistry,
  getAnalyticsMode,
  isCurrentConsentVersion,
  parseConsent,
  parseTheme,
  themePreferenceCategories,
  type ConsentLocale,
  type StoredConsent,
  type ThemeChoice,
} from "@/lib/consent/registry";
import type { ConsentDecision } from "@/lib/consent/log";
import {
  getRememberedLocale,
  rememberedLocaleCookie,
} from "@/lib/consent/language";
import { withdrawLoadedAnalytics } from "@/lib/consent/withdrawal";
import { consentCopy } from "./translations";
import "vanilla-cookieconsent/dist/cookieconsent.css";
import "./consent.css";

type Cmp = typeof CookieConsentType;
type Handlers = {
  decision: (cookie: StoredConsent, first: boolean) => void;
  restore: (cookie: StoredConsent) => void;
};
let cmp: Cmp | null = null;
let initialization: Promise<void> | null = null;
let live: Handlers | null = null;
let settingsTrigger: HTMLElement | null = null;

function forgetLanguagePreference() {
  try {
    document.cookie = rememberedLocaleCookie(
      null,
      location.protocol === "https:",
    );
  } catch {
    /* A failed deletion never authorizes use of an old language choice. */
  }
}

function translations(locale: ConsentLocale): CookieConsentType.Translation {
  const t = consentCopy[locale];
  const mode = getAnalyticsMode();
  const sectionRows = getActiveCookieRegistry(mode);
  const purposes = {
    necessary: t.consentPurpose,
    preferences: t.themePurpose,
    analytics: t.analyticsPurpose,
  };
  return {
    consentModal: {
      title: t.title,
      description: `${t.description} ${mode === "disabled" ? t.disabledDescription : t.analyticsDescription}${mode === "mock" ? ` <strong>${t.mock}</strong>` : ""}`,
      acceptAllBtn: t.acceptAll,
      acceptNecessaryBtn: t.reject,
      showPreferencesBtn: t.configure,
      footer: `<a href="/${locale}/cookies">${t.cookies}</a><a href="/${locale}/privacy">${t.privacy}</a>`,
    },
    preferencesModal: {
      title: t.preferencesTitle,
      acceptAllBtn: t.acceptAll,
      acceptNecessaryBtn: t.reject,
      savePreferencesBtn: t.save,
      closeIconLabel: t.close,
      sections: [
        { description: `${mode === "mock" ? `${t.mock} ` : ""}${t.more}` },
        {
          title: t.necessary,
          description: t.necessaryBody,
          linkedCategory: "necessary",
        },
        {
          title: t.preferences,
          description: t.preferencesBody,
          linkedCategory: "preferences",
        },
        ...(mode !== "disabled"
          ? [
              {
                title: t.analytics,
                description: t.analyticsBody,
                linkedCategory: "analytics",
              },
            ]
          : []),
        {
          title: t.registryCaption,
          cookieTable: {
            caption: t.registryCaption,
            headers: {
              name: t.storageName,
              purpose: t.purpose,
              provider: t.provider,
              retention: t.retention,
            },
            body: sectionRows.map((item) => ({
              name: `${item.name} (${item.storage})`,
              purpose:
                item.name === LANG_COOKIE
                  ? t.languagePurpose
                  : purposes[item.category],
              provider: item.provider === "site" ? t.site : item.provider,
              retention: t.days,
            })),
          },
        },
        {
          description: `<a href="/${locale}/cookies">${t.cookies}</a> · <a href="/${locale}/privacy">${t.privacy}</a>`,
        },
      ],
    },
  };
}

function syncModalState() {
  requestAnimationFrame(() => {
    const root = document.documentElement;
    root.dataset.consentOpen = String(
      root.classList.contains("show--consent") ||
        root.classList.contains("show--preferences"),
    );
  });
}

async function initializeCmp(locale: ConsentLocale) {
  if (initialization) {
    await initialization;
    await cmp?.setLanguage(locale, true);
    return;
  }
  initialization = (async () => {
    cmp = await import("vanilla-cookieconsent");
    await cmp.run({
      root: "#consent-root",
      mode: "opt-in",
      autoShow: getAnalyticsMode() !== "disabled",
      revision: CONSENT_REVISION,
      manageScriptTags: false,
      autoClearCookies: true,
      hideFromBots: false,
      disablePageInteraction: false,
      cookie: {
        name: CONSENT_COOKIE,
        domain: "",
        path: "/",
        secure: location.protocol === "https:",
        sameSite: "Lax",
        expiresAfterDays: CONSENT_DAYS,
        useLocalStorage: false,
      },
      guiOptions: {
        consentModal: {
          layout: "box wide",
          position: "bottom right",
          equalWeightButtons: true,
        },
        preferencesModal: { layout: "box", equalWeightButtons: true },
      },
      categories: {
        necessary: { enabled: true, readOnly: true },
        preferences: { enabled: false },
        ...(getAnalyticsMode() !== "disabled"
          ? {
              analytics: {
                enabled: false,
                autoClear: { cookies: [{ name: /^_ga(?:_|$)/, path: "/" }] },
              },
            }
          : {}),
      },
      language: {
        default: locale,
        translations: {
          bg: translations("bg"),
          ru: translations("ru"),
          en: translations("en"),
          fr: translations("fr"),
        },
      },
      onFirstConsent: ({ cookie }) =>
        live?.decision(cookie as StoredConsent, true),
      onConsent: ({ cookie }) => live?.restore(cookie as StoredConsent),
      onChange: ({ cookie }) => live?.decision(cookie as StoredConsent, false),
      onModalShow: syncModalState,
      onModalHide: ({ modalName }) => {
        syncModalState();
        if (modalName === "preferencesModal") {
          requestAnimationFrame(() =>
            settingsTrigger?.focus({ preventScroll: true }),
          );
          // Cancel the effect of the CMP's delayed initial focus when Escape is fast.
          setTimeout(() => {
            if (
              !document.documentElement.classList.contains("show--preferences")
            )
              settingsTrigger?.focus({ preventScroll: true });
          }, 240);
        }
      },
    });
  })();
  try {
    await initialization;
  } catch (error) {
    initialization = null;
    throw error;
  }
}

type ConsentState = {
  locale: ConsentLocale;
  preferences: boolean;
  analytics: boolean;
  theme: ThemeChoice;
  ready: boolean;
  chooseTheme: (theme: ThemeChoice) => void;
  rememberLanguage: (locale: ConsentLocale) => Promise<boolean>;
  openSettings: (trigger?: HTMLElement) => void;
  adapter: AnalyticsAdapter;
};
const ConsentContext = createContext<ConsentState | null>(null);
export const useConsent = () => useContext(ConsentContext);

export function ConsentController({
  locale,
  children,
  publicReady = false,
}: {
  locale: ConsentLocale;
  children: ReactNode;
  publicReady?: boolean;
}) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [theme, setThemeChoice] = useState<ThemeChoice | null>(null);
  const [error, setError] = useState(false);
  const [adapter] = useState(
    () =>
      new AnalyticsAdapter(
        getAnalyticsMode(),
        process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
        publicReady,
      ),
  );
  const pathRef = useRef(pathname);
  const localeRef = useRef(locale);
  const prefsRef = useRef(false);
  const analyticsRef = useRef(false);
  const themeRef = useRef<ThemeChoice>("system");
  const decisionSequence = useRef(0);
  const journalPending = useRef(false);
  const preferenceWaiters = useRef(new Set<(allowed: boolean) => void>());
  const settlePreferences = useCallback((allowed: boolean) => {
    for (const done of preferenceWaiters.current) done(allowed);
    preferenceWaiters.current.clear();
  }, []);
  useEffect(() => {
    pathRef.current = pathname;
    localeRef.current = locale;
  }, [pathname, locale]);

  const failClosed = useCallback(() => {
    adapter.revoke(false);
    analyticsRef.current = false;
    prefsRef.current = false;
    setAnalytics(false);
    setPreferences(false);
    setError(true);
    settlePreferences(false);
    forgetLanguagePreference();
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      /* Storage failure keeps optional features disabled. */
    }
  }, [adapter, settlePreferences]);

  const restore = useCallback(
    (candidate: StoredConsent) => {
      const stored = parseConsent(cookieValue(document.cookie, CONSENT_COOKIE));
      if (
        !stored ||
        stored.consentId !== candidate.consentId ||
        !stored.data?.logAcknowledged ||
        stored.data.policyVersion !== POLICY_VERSION ||
        stored.data.uiVersion !== UI_VERSION
      )
        return;
      const prefs = stored.categories.includes("preferences");
      const stats =
        getAnalyticsMode() !== "disabled" &&
        stored.categories.includes("analytics") &&
        (getAnalyticsMode() !== "ga4" || stored.data.logMode === "provider");
      prefsRef.current = prefs;
      analyticsRef.current = stats;
      setPreferences(prefs);
      setAnalytics(stats);
      try {
        if (prefs) {
          const raw = localStorage.getItem(THEME_STORAGE_KEY);
          const saved = parseTheme(raw);
          if (raw && !saved) localStorage.removeItem(THEME_STORAGE_KEY);
          if (saved) {
            themeRef.current = saved;
            setThemeChoice(saved);
          }
        } else {
          localStorage.removeItem(THEME_STORAGE_KEY);
          forgetLanguagePreference();
        }
      } catch {
        failClosed();
        return;
      }
      if (stats) adapter.allow(pathRef.current);
    },
    [adapter, failClosed],
  );

  const decision = useCallback(
    async (candidate: StoredConsent, first: boolean) => {
      const sequence = ++decisionSequence.current;
      const previousAnalytics = analyticsRef.current;
      adapter.suspend();
      analyticsRef.current = false;
      setAnalytics(false);
      const stored = parseConsent(cookieValue(document.cookie, CONSENT_COOKIE));
      if (!stored || stored.consentId !== candidate.consentId || !cmp) {
        failClosed();
        return;
      }
      const prefs = stored.categories.includes("preferences");
      const stats =
        getAnalyticsMode() !== "disabled" &&
        stored.categories.includes("analytics");
      const requestedPreferences = candidate.categories.includes("preferences");
      const requestedAnalytics =
        getAnalyticsMode() !== "disabled" &&
        candidate.categories.includes("analytics");
      if (prefs !== requestedPreferences || stats !== requestedAnalytics) {
        failClosed();
        return;
      }
      if (!stats) adapter.revoke(false);
      cmp.setCookieData({
        value: {
          policyVersion: POLICY_VERSION,
          uiVersion: UI_VERSION,
          logAcknowledged: false,
        },
        mode: "overwrite",
      });
      if (!prefs) {
        settlePreferences(false);
        forgetLanguagePreference();
        prefsRef.current = false;
        setPreferences(false);
        themeRef.current = "system";
        setThemeChoice("system");
        try {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } catch {
          /* Revocation is effective even if storage is unavailable. */
        }
      }
      const action =
        previousAnalytics && !stats
          ? "withdraw"
          : !prefs && !stats
            ? "reject"
            : first
              ? "accept"
              : "update";
      const payload: ConsentDecision = {
        consentId: stored.consentId,
        policyVersion: POLICY_VERSION,
        uiVersion: UI_VERSION,
        locale: localeRef.current,
        categories: { necessary: true, preferences: prefs, analytics: stats },
        action,
      };
      if (!stats && adapter.loaded) {
        const persisted = withdrawLoadedAnalytics({
          adapter,
          persistRefusal: () => {
            const refusal = parseConsent(
              cookieValue(document.cookie, CONSENT_COOKIE),
            );
            return Boolean(
              refusal &&
              refusal.consentId === stored.consentId &&
              !refusal.categories.includes("analytics"),
            );
          },
          logDecision: () =>
            fetch("/api/consent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: JSON.stringify(payload),
              keepalive: true,
              signal: AbortSignal.timeout(4000),
            }),
          reloadDocument: () => location.reload(),
        });
        if (!persisted) failClosed();
        return;
      }
      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(), 4000);
      journalPending.current = true;
      try {
        const response = await fetch("/api/consent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
          signal: timeout.signal,
        });
        if (!response.ok) throw new Error("Consent logging rejected");
        const result = (await response.json()) as {
          accepted?: boolean;
          mode?: string;
        };
        if (
          !result.accepted ||
          !["mock", "provider"].includes(result.mode || "")
        )
          throw new Error("Consent logging not acknowledged");
        if (sequence !== decisionSequence.current) return;
        if (
          !cmp.setCookieData({
            value: {
              policyVersion: POLICY_VERSION,
              uiVersion: UI_VERSION,
              logAcknowledged: true,
              logMode: result.mode,
            },
            mode: "overwrite",
          })
        )
          throw new Error("Consent storage unavailable");
        const verified = parseConsent(
          cookieValue(document.cookie, CONSENT_COOKIE),
        );
        if (!verified?.data?.logAcknowledged)
          throw new Error("Consent verification failed");
        setError(false);
        prefsRef.current = prefs;
        setPreferences(prefs);
        if (prefs)
          localStorage.setItem(
            THEME_STORAGE_KEY,
            JSON.stringify({
              theme: themeRef.current,
              expiresAt: Date.now() + CONSENT_TTL,
            }),
          );
        restore(verified);
        settlePreferences(prefs && prefsRef.current);
      } catch {
        if (sequence === decisionSequence.current) failClosed();
      } finally {
        clearTimeout(timer);
        if (sequence === decisionSequence.current)
          journalPending.current = false;
      }
    },
    [adapter, failClosed, restore, settlePreferences],
  );

  useEffect(() => {
    live = {
      decision: (cookie, first) => {
        void decision(cookie, first);
      },
      restore,
    };
    let active = true;
    const candidate = parseConsent(
      cookieValue(document.cookie, CONSENT_COOKIE),
    );
    const existing = isCurrentConsentVersion(candidate) ? candidate : null;
    if (!existing) {
      adapter.revoke(false);
      forgetLanguagePreference();
      document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
      if (cmp) {
        cmp.reset(true);
        initialization = null;
      }
      try {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } catch {
        /* No optional storage is read before consent. */
      }
    }
    void initializeCmp(locale)
      .then(() => {
        if (!active) return;
        if (existing) restore(existing);
        if (!theme) setThemeChoice(themeRef.current);
        setReady(true);
      })
      .catch(() => {
        if (active) {
          failClosed();
          setReady(true);
          setThemeChoice("system");
        }
      });
    return () => {
      active = false;
      live = null;
      settlePreferences(false);
    };
    // The CMP singleton is localized separately so route changes do not recreate it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decision, restore, failClosed]);

  useEffect(() => {
    if (ready) void cmp?.setLanguage(locale, true);
  }, [locale, ready]);

  useEffect(() => {
    if (analyticsRef.current) adapter.allow(pathname);
    else adapter.pageView(pathname);
  }, [adapter, pathname]);

  useEffect(() => {
    if (!theme) return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const checkExpiry = () => {
      const candidate = parseConsent(
        cookieValue(document.cookie, CONSENT_COOKIE),
      );
      const stored = isCurrentConsentVersion(candidate) ? candidate : null;
      if ((prefsRef.current || analyticsRef.current) && !stored) {
        decisionSequence.current += 1;
        adapter.revoke(false);
        prefsRef.current = false;
        analyticsRef.current = false;
        setPreferences(false);
        setAnalytics(false);
        settlePreferences(false);
        forgetLanguagePreference();
        themeRef.current = "system";
        setThemeChoice("system");
        try {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } catch {
          /* Optional storage remains disabled. */
        }
        cmp?.reset(true);
        initialization = null;
        void initializeCmp(localeRef.current).catch(failClosed);
      }
    };
    const timer = setInterval(checkExpiry, 30_000);
    window.addEventListener("focus", checkExpiry);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", checkExpiry);
    };
  }, [adapter, failClosed, settlePreferences]);

  useEffect(() => {
    const syncTheme = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      // next-themes assumes a plain-string storage value and rewrites removed values.
      // This adapter owns the JSON/TTL record and prevents that fallback write.
      event.stopImmediatePropagation();
      const current = parseConsent(
        cookieValue(document.cookie, CONSENT_COOKIE),
      );
      if (
        !current?.categories.includes("preferences") ||
        !current.data?.logAcknowledged
      ) {
        prefsRef.current = false;
        setPreferences(false);
        forgetLanguagePreference();
        themeRef.current = "system";
        setThemeChoice("system");
        try {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } catch {
          /* Revocation remains effective. */
        }
        return;
      }
      const saved = parseTheme(event.newValue);
      if (saved) {
        themeRef.current = saved;
        setThemeChoice(saved);
      }
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  useEffect(() => {
    const retryUnacknowledged = (event: MouseEvent) => {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(
          '#cc-main button[data-role="save"], #cc-main button[data-role="all"], #cc-main button[data-role="necessary"]',
        )
      )
        return;
      const previousSequence = decisionSequence.current;
      setTimeout(() => {
        const stored = parseConsent(
          cookieValue(document.cookie, CONSENT_COOKIE),
        );
        // The CMP emits no change event for an unchanged selection. A failed
        // journal acknowledgement can therefore be retried explicitly via Save.
        if (
          stored &&
          !stored.data?.logAcknowledged &&
          previousSequence === decisionSequence.current
        )
          void decision(stored, false);
      }, 100);
    };
    document.addEventListener("click", retryUnacknowledged, true);
    return () =>
      document.removeEventListener("click", retryUnacknowledged, true);
  }, [decision]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;
      const placement = (anchor.dataset.analyticsPlacement ||
        anchor.dataset.placement ||
        (anchor.closest("header")
          ? "header"
          : anchor.closest("footer")
            ? "footer"
            : "content")) as Placement;
      const explicit = (anchor.dataset.analyticsEvent ||
        anchor.dataset.analytics) as
        Exclude<AnalyticsEventName, "page_view"> | undefined;
      const url = new URL(anchor.href, location.href);
      const inferred =
        url.protocol === "tel:"
          ? "contact_click"
          : url.hostname === "maps.app.goo.gl"
            ? "directions_click"
            : /\/appointment$/.test(url.pathname)
              ? url.searchParams.get("intent") === "course"
                ? "course_interest"
                : "appointment_cta_click"
              : undefined;
      if (explicit || inferred) adapter.track(explicit || inferred!, placement);
      if (
        url.origin === location.origin &&
        !event.defaultPrevented &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.button === 0 &&
        anchor.target !== "_blank" &&
        adapter.beforeNavigation(url.pathname)
      ) {
        event.preventDefault();
        event.stopPropagation();
        location.assign(url.href);
      }
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [adapter]);

  const chooseTheme = async (choice: ThemeChoice) => {
    themeRef.current = choice;
    setThemeChoice(choice);
    const raw = cookieValue(document.cookie, CONSENT_COOKIE);
    let stored = parseConsent(raw);
    if (
      isCurrentConsentVersion(stored) &&
      stored.categories.includes("preferences") &&
      stored.data?.logAcknowledged
    ) {
      try {
        localStorage.setItem(
          THEME_STORAGE_KEY,
          JSON.stringify({
            theme: choice,
            expiresAt: Date.now() + CONSENT_TTL,
          }),
        );
      } catch {
        failClosed();
      }
      return;
    }
    if (!ready || !cmp) {
      failClosed();
      return;
    }
    try {
      if (raw && !isCurrentConsentVersion(stored)) {
        cmp.reset(true);
        initialization = null;
        await initializeCmp(localeRef.current);
        stored = null;
      }
      if (!cmp) {
        failClosed();
        return;
      }
      const unchangedPreference = stored?.categories.includes("preferences");
      cmp.acceptCategory(
        themePreferenceCategories(stored, getAnalyticsMode() !== "disabled"),
      );
      cmp.hide();
      if (unchangedPreference && !journalPending.current) {
        const candidate = parseConsent(
          cookieValue(document.cookie, CONSENT_COOKIE),
        );
        if (candidate) await decision(candidate, false);
        else failClosed();
      }
    } catch {
      failClosed();
    }
  };
  const rememberLanguage = async (choice: ConsentLocale): Promise<boolean> => {
    if (!["bg", "ru", "en", "fr"].includes(choice)) return false;
    const persist = () => {
      try {
        document.cookie = rememberedLocaleCookie(
          choice,
          location.protocol === "https:",
        );
        if (getRememberedLocale(document.cookie) !== choice)
          throw new Error("Language storage unavailable");
        setError(false);
        return true;
      } catch {
        // A language-write failure must not erase an existing, valid theme choice.
        adapter.revoke(false);
        analyticsRef.current = false;
        setAnalytics(false);
        setError(true);
        return false;
      }
    };
    try {
      let raw = cookieValue(document.cookie, CONSENT_COOKIE);
      let stored = parseConsent(raw);
      if (
        isCurrentConsentVersion(stored) &&
        stored.data?.logAcknowledged &&
        stored.categories.includes("preferences")
      )
        return persist();
      if (!cmp || !ready) await initializeCmp(localeRef.current);
      if (!cmp) return false;
      if (raw && !isCurrentConsentVersion(stored)) {
        cmp.reset(true);
        initialization = null;
        await initializeCmp(localeRef.current);
        stored = null;
      }
      const allowed = await new Promise<boolean>((resolve) => {
        const done = (value: boolean) => {
          clearTimeout(timer);
          preferenceWaiters.current.delete(done);
          resolve(value);
        };
        const timer = setTimeout(() => done(false), 6000);
        preferenceWaiters.current.add(done);
        try {
          const unchangedPreference =
            stored?.categories.includes("preferences");
          cmp!.acceptCategory(
            themePreferenceCategories(
              stored,
              getAnalyticsMode() !== "disabled",
            ),
          );
          cmp!.hide();
          if (unchangedPreference && !journalPending.current) {
            const candidate = parseConsent(
              cookieValue(document.cookie, CONSENT_COOKIE),
            );
            if (candidate) void decision(candidate, false);
            else done(false);
          }
        } catch {
          done(false);
        }
      });
      if (!allowed) {
        setError(true);
        return false;
      }
      raw = cookieValue(document.cookie, CONSENT_COOKIE);
      stored = parseConsent(raw);
      return isCurrentConsentVersion(stored) &&
        stored.data?.logAcknowledged &&
        stored.categories.includes("preferences")
        ? persist()
        : false;
    } catch {
      setError(true);
      return false;
    }
  };
  const openSettings = (trigger?: HTMLElement) => {
    if (!ready || !cmp) return;
    settingsTrigger =
      trigger ||
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    const dialog = settingsTrigger?.closest<HTMLDialogElement>("dialog[open]");
    if (dialog) {
      dialog.close();
      settingsTrigger = document.querySelector<HTMLElement>(
        "[data-cookie-settings]",
      );
    }
    cmp.hide();
    settingsTrigger?.focus({ preventScroll: true });
    cmp.showPreferences();
  };

  return (
    <ConsentContext.Provider
      value={{
        locale,
        preferences,
        analytics,
        theme: theme || "system",
        ready,
        chooseTheme,
        rememberLanguage,
        openSettings,
        adapter: adapter,
      }}
    >
      {preferences && theme ? (
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="system"
          forcedTheme={theme}
          scriptProps={{ type: "application/x-stanev-theme" }}
          storageKey={THEME_STORAGE_KEY}
          enableSystem
          enableColorScheme
        >
          <span hidden aria-hidden="true" />
        </ThemeProvider>
      ) : null}
      <div id="consent-root" />
      {children}
      {error ? (
        <p className="consent-status" role="status">
          {consentCopy[locale].error}
        </p>
      ) : null}
    </ConsentContext.Provider>
  );
}

export function CookieSettingsButton({
  locale,
  className,
}: {
  locale?: ConsentLocale;
  className?: string;
}) {
  const context = useConsent();
  const chosen = locale || context?.locale || "bg";
  return (
    <button
      type="button"
      data-cookie-settings
      className={className || "cookie-settings-button"}
      onClick={(event) => context?.openSettings(event.currentTarget)}
      disabled={!context?.ready}
    >
      {consentCopy[chosen].settings}
    </button>
  );
}

function ThemeSymbol({ choice }: { choice: ThemeChoice }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {choice === "light" ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
        </>
      ) : choice === "dark" ? (
        <path d="M20.5 13.2A8.7 8.7 0 0 1 10.8 3.5a8.7 8.7 0 1 0 9.7 9.7Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16" />
          <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function ThemeSwitcher({
  locale,
  compact = true,
}: {
  locale?: ConsentLocale;
  compact?: boolean;
}) {
  const context = useConsent();
  const chosen = locale || context?.locale || "bg";
  const t = consentCopy[chosen];
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const noticeId = useId();
  const choices: ThemeChoice[] = ["light", "dark", "system"];
  const selected = context?.theme || "system";
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    container.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus();
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    };
    const blur = (event: FocusEvent) => {
      if (
        event.target instanceof Node &&
        !container.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", blur);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", blur);
    };
  }, [open]);

  return (
    <div
      ref={container}
      className={`theme-switcher${compact ? " theme-switcher--compact" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        if (
          !open ||
          !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
        )
          return;
        event.preventDefault();
        const options = Array.from(
          container.current?.querySelectorAll<HTMLButtonElement>(
            '[role="menuitemradio"]',
          ) || [],
        );
        const index = options.findIndex(
          (item) => item === document.activeElement,
        );
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? options.length - 1
              : (index +
                  (event.key === "ArrowDown" ? 1 : -1) +
                  options.length) %
                options.length;
        options[next]?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="theme-trigger"
        aria-label={t.theme}
        title={t[selected]}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={!context?.ready}
        onClick={() => setOpen(!open)}
      >
        <ThemeSymbol choice={selected} />
      </button>
      {open ? (
        <div
          className="theme-popover"
          role="menu"
          aria-label={t.theme}
          aria-describedby={noticeId}
        >
          <p className="theme-popover-title">{t.theme}</p>
          <p className="theme-choice-note" id={noticeId}>
            {t.themeChoiceNotice}
          </p>
          {choices.map((choice) => (
            <button
              type="button"
              key={choice}
              role="menuitemradio"
              aria-checked={selected === choice}
              aria-describedby={noticeId}
              onClick={() => {
                context?.chooseTheme(choice);
                close();
              }}
            >
              <ThemeSymbol choice={choice} />
              <span>{t[choice]}</span>
              <span className="theme-check" aria-hidden="true">
                {selected === choice ? "✓" : ""}
              </span>
            </button>
          ))}
        </div>
      ) : null}
      {!compact ? (
        <p className="theme-note">
          {context?.preferences ? t.saved : t.temporary}
        </p>
      ) : null}
    </div>
  );
}

export function AnalyticsLink({
  href,
  children,
  ...props
}: LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: ReactNode;
  }) {
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

export function CookieRegistryTable({ locale }: { locale: ConsentLocale }) {
  const t = consentCopy[locale];
  const purposes = {
    necessary: t.consentPurpose,
    preferences: t.themePurpose,
    analytics: t.analyticsPurpose,
  };
  return (
    <div className="cookie-registry-wrap">
      <table className="cookie-registry">
        <caption>{t.registryCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.storageName}</th>
            <th scope="col">{t.purpose}</th>
            <th scope="col">{t.provider}</th>
            <th scope="col">{t.retention}</th>
          </tr>
        </thead>
        <tbody>
          {getActiveCookieRegistry().map((item) => (
            <tr key={item.name}>
              <th scope="row">
                <code>{item.name}</code>
                <br />
                {item.storage}
              </th>
              <td>
                {item.name === LANG_COOKIE
                  ? t.languagePurpose
                  : purposes[item.category]}
              </td>
              <td>{item.provider === "site" ? t.site : item.provider}</td>
              <td>{t.days}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
