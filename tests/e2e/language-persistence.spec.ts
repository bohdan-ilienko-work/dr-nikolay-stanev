import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { locales, type Locale } from "../../src/content/routes";
import {
  CONSENT_COOKIE,
  CONSENT_TTL,
  LANG_COOKIE,
} from "../../src/lib/consent/registry";
import { consentCopy } from "../../src/components/consent/translations";
import { chooseTheme, getMessages } from "./helpers";

const GOOGLE = /google-analytics\.com|googletagmanager\.com|doubleclick\.net/;
const googleRequests = new WeakMap<Page, string[]>();

async function chooseLanguage(page: Page, locale: Locale) {
  await page.locator("header .locale-switcher summary").click();
  await expect(
    page.locator("header .locale-options .language-choice-note"),
  ).toBeVisible();
  await expect(
    page.locator("header .locale-options .language-choice-note"),
  ).toContainText("180");
  await page.locator(`header .locale-options a[lang="${locale}"]`).click();
}

async function expectSavedLanguage(context: BrowserContext, locale: Locale) {
  await expect
    .poll(
      async () =>
        (await context.cookies()).find((cookie) => cookie.name === LANG_COOKIE)
          ?.value,
    )
    .toBe(locale);
  const cookies = await context.cookies();
  const language = cookies.find((cookie) => cookie.name === LANG_COOKIE)!;
  expect(language.path).toBe("/");
  expect(language.domain).toBe("localhost");
  expect(language.sameSite).toBe("Lax");
  expect(language.expires * 1000).toBeGreaterThan(Date.now());
  expect(language.expires * 1000).toBeLessThanOrEqual(
    Date.now() + CONSENT_TTL + 1000,
  );
  const consent = cookies.find((cookie) => cookie.name === CONSENT_COOKIE);
  expect(consent).toBeTruthy();
  const record = JSON.parse(decodeURIComponent(consent!.value));
  expect(record.data?.logAcknowledged).toBe(true);
  expect(record.categories.sort()).toEqual(["necessary", "preferences"]);
}

async function expectRootRedirect(context: BrowserContext, locale: Locale) {
  const response = await context.request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe(`/${locale}`);
  expect(response.headers()["cache-control"]).toMatch(/no-store/i);
  expect(response.headers()["cache-control"]).toMatch(/private/i);
  expect(response.headers().vary).toMatch(/cookie/i);
}

test.beforeEach(async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  googleRequests.set(page, []);
  page.on("request", (request) => {
    if (GOOGLE.test(request.url()))
      googleRequests.get(page)!.push(request.url());
  });
  await context.route(GOOGLE, (route) => route.abort());
});

test.afterEach(async ({ page }) => {
  expect(googleRequests.get(page)).toEqual([]);
});

test("fresh root uses Bulgarian without detecting the browser language or saving preferences", async ({
  page,
  context,
}) => {
  const response = await context.request.get("/", {
    maxRedirects: 0,
    headers: { "Accept-Language": "fr-FR,fr;q=0.9" },
  });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/bg");
  expect(response.headers()["cache-control"]).toMatch(/no-store/i);
  expect(response.headers()["cache-control"]).toMatch(/private/i);
  expect(response.headers().vary).toMatch(/cookie/i);
  await page.goto("/en");
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

for (const locale of locales) {
  test(`explicit ${locale} choice preserves the service route and remembers the root language`, async ({
    page,
    context,
  }) => {
    const initial = locale === "bg" ? "en" : "bg";
    await page.goto(`/${initial}/services/endodontics`);
    await chooseLanguage(page, locale);
    await expect(page).toHaveURL(
      new RegExp(`/${locale}/services/endodontics$`),
    );
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expectSavedLanguage(context, locale);
    await expectRootRedirect(context, locale);
    const barePage = await context.request.get("/first-visit", {
      maxRedirects: 0,
    });
    expect(barePage.status()).toBe(307);
    expect(new URL(barePage.headers().location, barePage.url()).pathname).toBe(
      `/${locale}/first-visit`,
    );
    await page.goto("/");
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
  });
}

test("an explicit localized URL remains authoritative over a saved language", async ({
  page,
  context,
}) => {
  await page.goto("/bg/contact");
  await chooseLanguage(page, "en");
  await expectSavedLanguage(context, "en");
  await page.goto("/fr/contact");
  await expect(page).toHaveURL(/\/fr\/contact$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expectRootRedirect(context, "en");
});

for (const width of [320, 390]) {
  test(`mobile language choice is remembered at ${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/bg/first-visit");
    const text = getMessages("bg");
    await page.getByRole("button", { name: text.menu, exact: true }).click();
    await expect(
      page.locator(".mobile-languages .language-choice-note"),
    ).toBeVisible();
    await expect(
      page.locator(".mobile-languages .language-choice-note"),
    ).toContainText("180");
    await page
      .getByRole("dialog", { name: text.menu })
      .locator('.mobile-languages a[lang="ru"]')
      .click();
    await expect(page).toHaveURL(/\/ru\/first-visit$/);
    await expectSavedLanguage(context, "ru");
    await expectRootRedirect(context, "ru");
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
  });
}

test("footer language choice preserves an existing explicit theme", async ({
  page,
  context,
}) => {
  await page.goto("/en/contact");
  await chooseTheme(page, "en", "dark");
  await expect(
    page.locator("footer .footer-languages .language-choice-note"),
  ).toBeVisible();
  await expect(
    page.locator("footer .footer-languages .language-choice-note"),
  ).toContainText("180");
  await page.locator('footer .footer-languages a[lang="fr"]').click();
  await expect(page).toHaveURL(/\/fr\/contact$/);
  await expectSavedLanguage(context, "fr");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectRootRedirect(context, "fr");
});

test("a language cookie without acknowledged preference permission is ignored", async ({
  context,
}) => {
  await context.addCookies([
    {
      name: LANG_COOKIE,
      value: "en",
      url: "http://localhost:3001",
      sameSite: "Lax",
    },
  ]);
  const response = await context.request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/bg");
});

test("an unsupported saved language cannot redirect outside the locale registry", async ({
  page,
  context,
}) => {
  await page.goto("/bg");
  await chooseLanguage(page, "en");
  await expectSavedLanguage(context, "en");
  await context.addCookies([
    {
      name: LANG_COOKIE,
      value: "https://untrusted.example",
      url: "http://localhost:3001",
      sameSite: "Lax",
    },
  ]);
  const response = await context.request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  const destination = new URL(response.headers().location, response.url());
  expect(destination.origin).toBe("http://localhost:3001");
  expect(destination.pathname).toBe("/bg");
});

test("withdrawing preferences removes the remembered language", async ({
  page,
  context,
}) => {
  await page.goto("/bg");
  await chooseLanguage(page, "en");
  await expectSavedLanguage(context, "en");
  await page
    .getByRole("button", { name: consentCopy.en.settings, exact: true })
    .click();
  await expect(page.locator("#cc-main .pm")).toBeVisible();
  await page
    .locator('#cc-main input[value="preferences"]')
    .setChecked(false, { force: true });
  await page
    .getByRole("button", { name: consentCopy.en.save, exact: true })
    .click();
  await expect
    .poll(async () =>
      (await context.cookies()).some((cookie) => cookie.name === LANG_COOKIE),
    )
    .toBe(false);
  const response = await context.request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/bg");
});

test("failed consent acknowledgement does not persist a language preference", async ({
  page,
  context,
}) => {
  await context.route("**/api/consent", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: '{"ok":false}',
    }),
  );
  await page.goto("/bg/contact");
  await chooseLanguage(page, "en");
  await expect(page).toHaveURL(/\/en\/contact$/);
  expect(
    (await context.cookies()).some((cookie) => cookie.name === LANG_COOKIE),
  ).toBe(false);
  const response = await context.request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(new URL(response.headers().location, response.url()).pathname).toBe("/bg");
});
