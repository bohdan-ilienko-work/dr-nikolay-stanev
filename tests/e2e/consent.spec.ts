import { test, expect, type Page } from "@playwright/test";
import { consentCopy } from "../../src/components/consent/translations";
import { appointmentMessages } from "../../src/components/appointment/messages";

const GOOGLE =
  /google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com/;
const labels = {
  bg: consentCopy.bg.settings,
  ru: consentCopy.ru.settings,
  en: consentCopy.en.settings,
  fr: consentCopy.fr.settings,
};

async function waitForUiCallbacks(page: Page) {
  await page.waitForFunction(
    () =>
      (
        window as Window & { __stanevPendingUiTimers?: () => number }
      ).__stanevPendingUiTimers?.() === 0,
  );
}

async function waitForCmpReady(page: Page, locale: keyof typeof labels = "en") {
  await expect(
    page.getByRole("button", { name: labels[locale], exact: true }),
  ).toBeEnabled();
  await waitForUiCallbacks(page);
  const banner = page.locator("#cc-main .cm");
  const hasDecision = (await page.context().cookies()).some(
    (cookie) => cookie.name === "stanev_consent",
  );
  // A failed acknowledgement can reopen the banner while its status owns focus.
  // The vendor's initial region-focus invariant applies only before a first choice.
  if (!hasDecision && (await banner.isVisible()))
    await expect
      .poll(() =>
        banner.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
}

async function settings(page: Page, locale: keyof typeof labels = "en") {
  await waitForCmpReady(page, locale);
  await page.getByRole("button", { name: labels[locale], exact: true }).click();
  await expect(page.locator("#cc-main .pm")).toBeVisible();
  await waitForUiCallbacks(page);
  await expect
    .poll(() =>
      page
        .locator("#cc-main .pm")
        .evaluate((element) => element.contains(document.activeElement)),
    )
    .toBe(true);
}

async function chooseCategories(
  page: Page,
  preferences: boolean,
  analytics: boolean,
) {
  await settings(page);
  await page
    .locator('#cc-main input[value="preferences"]')
    .setChecked(preferences, { force: true });
  await page
    .locator('#cc-main input[value="analytics"]')
    .setChecked(analytics, { force: true });
  const logged = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/consent") &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Save choices", exact: true }).click();
  expect((await logged).status()).toBe(200);
  await expect
    .poll(async () => {
      const cookie = (await page.context().cookies()).find(
        (item) => item.name === "stanev_consent",
      );
      if (!cookie) return false;
      const decision = JSON.parse(decodeURIComponent(cookie.value));
      return (
        decision.data?.logAcknowledged === true &&
        decision.categories.includes("preferences") === preferences &&
        decision.categories.includes("analytics") === analytics
      );
    })
    .toBe(true);
  await expect(page.locator("#cc-main .pm")).toBeHidden();
  await waitForUiCallbacks(page);
  await expect(
    page.getByRole("button", { name: labels.en, exact: true }),
  ).toBeFocused();
}

test.beforeEach(async ({ context, page }) => {
  await page.addInitScript(() => {
    const pending = new Set<number>();
    const schedule = window.setTimeout.bind(window);
    const cancel = window.clearTimeout.bind(window);
    // Observe the real CMP animation/focus callbacks; do not sleep for guessed delays.
    window.setTimeout = ((
      handler: TimerHandler,
      delay?: number,
      ...parameters: unknown[]
    ) => {
      if (
        typeof handler !== "function" ||
        (delay ?? 0) > 500 ||
        (delay ?? 0) < 0
      )
        return schedule(handler, delay, ...parameters);
      let timer = 0;
      timer = schedule(() => {
        pending.delete(timer);
        Reflect.apply(handler, window, parameters);
      }, delay);
      pending.add(timer);
      return timer;
    }) as typeof window.setTimeout;
    window.clearTimeout = ((timer?: number) => {
      if (typeof timer === "number") pending.delete(timer);
      cancel(timer);
    }) as typeof window.clearTimeout;
    Object.defineProperty(window, "__stanevPendingUiTimers", {
      value: () => pending.size,
    });
  });
  await context.route(GOOGLE, (route) => route.abort());
});

test("new visitor and rejection never contact Google or persist a theme", async ({
  page,
  context,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (GOOGLE.test(request.url())) external.push(request.url());
  });
  await page.goto("/en");
  await expect(
    page.getByRole("button", { name: "Allow all", exact: true }).first(),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  await page
    .getByRole("button", { name: "Reject optional", exact: true })
    .first()
    .click();
  await expect
    .poll(async () =>
      (await context.cookies()).some(
        (cookie) => cookie.name === "stanev_consent",
      ),
    )
    .toBe(true);
  await page.reload();
  await expect(page.locator("#cc-main .cm")).toBeHidden();
  expect(
    (await context.cookies()).some((cookie) => cookie.name.startsWith("_ga")),
  ).toBe(false);
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  await page.goto("/fr/contact");
  await expect(
    page.locator('main a[href="tel:+359898580098"]').first(),
  ).toBeVisible();
  await page.close();
  expect(external).toEqual([]);
});

test("preferences alone preserve theme with TTL without analytics", async ({
  page,
}) => {
  await page.goto("/en");
  await chooseCategories(page, true, false);
  await page
    .getByRole("button", { name: "Theme", exact: true })
    .first()
    .click();
  await page.getByRole("menuitemradio", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const record = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("stanev_theme")!),
  );
  expect(record.theme).toBe("dark");
  expect(record.expiresAt).toBeGreaterThan(Date.now());
  expect(record.expiresAt).toBeLessThanOrEqual(
    Date.now() + 180 * 86400000 + 1000,
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  await chooseCategories(page, false, false);
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
});

test("analytics alone records one safe page view and full document boundaries", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (GOOGLE.test(request.url())) requests.push(request.url());
  });
  await page.goto("/en?email=never-collect#private");
  await chooseCategories(page, false, true);
  await expect
    .poll(async () =>
      page.evaluate(
        () =>
          (window as Window & { __stanevMockEvents?: unknown[] })
            .__stanevMockEvents?.length || 0,
      ),
    )
    .toBe(1);
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  const event = await page.evaluate(
    () =>
      (window as Window & { __stanevMockEvents?: unknown[] })
        .__stanevMockEvents?.[0],
  );
  expect(JSON.stringify(event)).not.toContain("never-collect");
  expect(JSON.stringify(event)).not.toContain("private");
  await page.evaluate(() => {
    (window as Window & { __documentMarker?: boolean }).__documentMarker = true;
  });
  await page.locator('main a[href="/en/services/endodontics"]').first().click();
  await expect(page).toHaveURL(/\/en\/services\/endodontics$/);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __documentMarker?: boolean }).__documentMarker,
    ),
  ).toBeUndefined();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  await page.goto("/fr/contact");
  await expect
    .poll(async () =>
      page.evaluate(
        () =>
          (window as Window & { __stanevMockEvents?: unknown[] })
            .__stanevMockEvents?.length || 0,
      ),
    )
    .toBe(1);
  expect(requests).toEqual([]);
});

test("withdrawal removes GA cookies immediately and persists refusal across reload", async ({
  page,
  context,
}) => {
  await page.goto("/en");
  await chooseCategories(page, false, true);
  await context.addCookies([
    { name: "_ga", value: "synthetic-test-id", url: "http://127.0.0.1:3002" },
    {
      name: "_ga_TEST",
      value: "synthetic-session-id",
      url: "http://127.0.0.1:3002",
    },
  ]);
  await chooseCategories(page, false, false);
  expect(
    (await context.cookies()).filter((cookie) => cookie.name.startsWith("_ga")),
  ).toEqual([]);
  const count = await page.evaluate(
    () =>
      (window as Window & { __stanevMockEvents?: unknown[] }).__stanevMockEvents
        ?.length || 0,
  );
  await page
    .locator('a[href="tel:+359898580098"]')
    .first()
    .dispatchEvent("click");
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents?.length || 0,
    ),
  ).toBe(count);
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
});

test("revision change, expiry and corrupt consent all require a new choice", async ({
  page,
  context,
}) => {
  await page.goto("/en");
  await chooseCategories(page, true, true);
  const original = (await context.cookies()).find(
    (cookie) => cookie.name === "stanev_consent",
  )!;
  const originalData = JSON.parse(decodeURIComponent(original.value));
  for (const change of [
    { ...originalData, revision: 999 },
    { ...originalData, data: { ...originalData.data, uiVersion: "1" } },
    {
      ...originalData,
      consentTimestamp: "2020-01-01T00:00:00.000Z",
      lastConsentTimestamp: "2020-01-01T00:00:00.000Z",
    },
    null,
  ]) {
    await context.addCookies([
      {
        ...original,
        value: change ? encodeURIComponent(JSON.stringify(change)) : "%invalid",
      },
    ]);
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Allow all", exact: true }).first(),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          (window as Window & { __stanevMockEvents?: unknown[] })
            .__stanevMockEvents || [],
      ),
    ).toEqual([]);
    expect(
      await page.evaluate(() => localStorage.getItem("stanev_theme")),
    ).toBeNull();
  }
});

test("logging failure closes analytics gate and sends only the consent allowlist", async ({
  page,
}) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route("**/api/consent", async (route) => {
    payloads.push(route.request().postDataJSON());
    if (payloads.length === 1)
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: '{"error":"UNAVAILABLE"}',
      });
    else await route.continue();
  });
  await page.goto("/en");
  await page
    .getByRole("button", { name: "Allow all", exact: true })
    .first()
    .click();
  await expect(page.getByRole("status")).toContainText("could not be verified");
  expect(payloads).toHaveLength(1);
  expect(Object.keys(payloads[0]).sort()).toEqual([
    "action",
    "categories",
    "consentId",
    "locale",
    "policyVersion",
    "uiVersion",
  ]);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  await chooseCategories(page, true, true);
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(payloads).toHaveLength(2);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents?.length,
    ),
  ).toBe(1);
});

test("browser storage failure keeps optional features disabled", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("Unavailable storage");
    };
    Storage.prototype.getItem = () => {
      throw new Error("Unavailable storage");
    };
    Storage.prototype.removeItem = () => {
      throw new Error("Unavailable storage");
    };
  });
  await page.goto("/en");
  await page
    .getByRole("button", { name: "Allow all", exact: true })
    .first()
    .click();
  await expect(page.getByRole("status")).toContainText("could not be verified");
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  await expect(
    page.locator('main a[href="tel:+359898580098"]').first(),
  ).toBeVisible();
});

test("settings translate on all locales, work at 320px and close with Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const locale of ["bg", "ru", "en", "fr"] as const) {
    await page.goto(`/${locale}/contact`);
    await settings(page, locale);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    await page.keyboard.press("Escape");
    await expect(page.locator("#cc-main .pm")).toBeHidden();
    await expect(
      page.getByRole("button", { name: labels[locale], exact: true }),
    ).toBeFocused();
  }
});

async function chooseTheme(
  page: Page,
  choice: "light" | "dark" | "system",
  locale: "bg" | "ru" | "en" | "fr" = "en",
) {
  const copy = consentCopy[locale];
  await waitForCmpReady(page, locale);
  await page
    .getByRole("button", { name: copy.theme, exact: true })
    .first()
    .click();
  await expect(page.locator(".theme-choice-note")).toHaveText(
    copy.themeChoiceNotice,
  );
  await expect(
    page.getByRole("menuitem", { name: copy.remember, exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("menuitemradio", { name: copy[choice], exact: true })
    .click();
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const raw = localStorage.getItem("stanev_theme");
        return raw ? JSON.parse(raw).theme : null;
      }),
    )
    .toBe(choice);
  const cookie = (await page.context().cookies()).find(
    (item) => item.name === "stanev_consent",
  )!;
  const consent = JSON.parse(decodeURIComponent(cookie.value));
  expect(consent.categories).toContain("preferences");
  expect(consent.data).toMatchObject({ uiVersion: "2", logAcknowledged: true });
  const record = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("stanev_theme")!),
  );
  expect(record.expiresAt).toBeGreaterThan(Date.now());
  expect(record.expiresAt).toBeLessThanOrEqual(
    Date.now() + 180 * 86400000 + 1000,
  );
  return consent;
}

test("system defaults follow the device without storage; an informed System choice persists only preferences", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  expect(
    (await context.cookies()).find((item) => item.name === "stanev_consent"),
  ).toBeUndefined();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const consent = await chooseTheme(page, "system");
  expect(consent.categories).toEqual(["necessary", "preferences"]);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/fr/contact");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("button", { name: consentCopy.fr.theme, exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("menuitemradio", {
      name: consentCopy.fr.system,
      exact: true,
    }),
  ).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await expect(
    page
      .getByRole("button", { name: consentCopy.fr.theme, exact: true })
      .first(),
  ).toBeFocused();
});

test("explicit light and dark themes persist across routes, languages and reload until preferences are withdrawn", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  await chooseTheme(page, "dark");
  await page.goto("/fr/services/endodontics");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await chooseTheme(page, "light", "fr");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/bg/contact");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.evaluate(() =>
    localStorage.setItem(
      "stanev_theme",
      JSON.stringify({ theme: "light", expiresAt: Date.now() - 1 }),
    ),
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  await chooseTheme(page, "light", "bg");
  await page.goto("/en/contact");
  await chooseCategories(page, false, false);
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("an informed theme choice preserves existing analytics permission without granting new categories", async ({
  page,
}) => {
  await page.goto("/en");
  await chooseCategories(page, false, true);
  const consent = await chooseTheme(page, "dark");
  expect(consent.categories.sort()).toEqual([
    "analytics",
    "necessary",
    "preferences",
  ]);
  const events = await page.evaluate(
    () =>
      (window as Window & { __stanevMockEvents?: { name: string }[] })
        .__stanevMockEvents || [],
  );
  expect(events.filter((event) => event.name === "page_view")).toHaveLength(1);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a failed informed theme acknowledgement does not write optional storage or start analytics", async ({
  page,
}) => {
  await page.route("**/api/consent", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: '{"error":"UNAVAILABLE"}',
    }),
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  await waitForCmpReady(page);
  await page
    .getByRole("button", { name: consentCopy.en.theme, exact: true })
    .first()
    .click();
  await expect(page.locator(".theme-choice-note")).toHaveText(
    consentCopy.en.themeChoiceNotice,
  );
  await page
    .getByRole("menuitemradio", { name: consentCopy.en.dark, exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("could not be verified");
  expect(
    await page.evaluate(() => localStorage.getItem("stanev_theme")),
  ).toBeNull();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("a private appointment draft pauses consented analytics and close restores it without duplicate page views", async ({
  page,
}) => {
  const copy = appointmentMessages.en;
  const formRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/inquiries"))
      formRequests.push(request.url());
  });
  await page.goto("/en");
  await chooseCategories(page, false, true);
  const events = () =>
    page.evaluate(
      () =>
        (
          window as Window & {
            __stanevMockEvents?: { name: string; params: unknown }[];
          }
        ).__stanevMockEvents || [],
    );
  expect((await events()).map((event) => event.name)).toEqual(["page_view"]);
  const appointment = page
    .locator('main a[href="/en/appointment"]:visible')
    .first();
  await appointment.click();
  const dialog = page.locator(".appointment-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel(copy.name, { exact: true })).toBeFocused();
  expect((await events()).map((event) => event.name)).toEqual([
    "page_view",
    "appointment_cta_click",
  ]);
  await dialog.getByLabel(copy.name, { exact: true }).fill("Élodie Draft");
  await dialog
    .getByLabel(copy.contactMethod, { exact: true })
    .selectOption("email");
  await dialog
    .getByLabel(copy.email, { exact: true })
    .fill("private.draft@example.test");
  await dialog
    .getByLabel(copy.reason, { exact: true })
    .fill("Private organisational note for the doctor.");
  await dialog.locator('[name="privacyAcknowledged"]').check();
  await dialog.getByRole("button", { name: copy.prepare, exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: copy.previewTitle, exact: true }),
  ).toBeVisible();
  const recorded = await events();
  expect(recorded.map((event) => event.name)).toEqual([
    "page_view",
    "appointment_cta_click",
  ]);
  expect(JSON.stringify(recorded)).not.toContain("private.draft");
  expect(JSON.stringify(recorded)).not.toContain("Élodie");
  expect(JSON.stringify(recorded)).not.toContain("Private organisational");
  expect(formRequests).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(
    (await events()).filter((event) => event.name === "page_view"),
  ).toHaveLength(1);
  // A second real CTA can be measured only after the valid gate is restored.
  await appointment.click();
  await expect(dialog).toBeVisible();
  expect((await events()).map((event) => event.name)).toEqual([
    "page_view",
    "appointment_cta_click",
    "appointment_cta_click",
  ]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(
    (await events()).filter((event) => event.name === "page_view"),
  ).toHaveLength(1);
  expect(formRequests).toEqual([]);
});
