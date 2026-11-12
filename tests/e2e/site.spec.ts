import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { locales, routes } from "../../src/content/routes";
import { addresses } from "../../src/content/clinic";
import { chooseTheme, getMessages, getPage, expectThemePersisted } from "./helpers";

const canonicalOrigin = (
  process.env.SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");
const templates = [
  "",
  "/services/endodontics",
  "/children",
  "/education/broken-instrument-removal",
  "/contact",
];
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");

for (const locale of locales) {
  for (const route of routes) {
    test(`SSR ${locale}${route.path || "/"} has its own content and SEO`, async ({
      request,
    }) => {
      const response = await request.get(`/${locale}${route.path}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      const content = getPage(locale, route.id);
      expect(html).toContain(`<html lang="${locale}"`);
      expect(html.match(/<h1(?:\s[^>]*)?>/g)).toHaveLength(1);
      expect(
        html.includes(escapeHtml(content.h1)),
        `${locale}${route.path}: server H1`,
      ).toBe(true);
      expect(
        html.includes(`<title>${escapeHtml(content.title)}</title>`),
        `${locale}${route.path}: title`,
      ).toBe(true);
      expect(
        html.includes(
          `name="description" content="${escapeHtml(content.description)}"`,
        ),
        `${locale}${route.path}: description`,
      ).toBe(true);
      expect(
        html.includes(
          `rel="canonical" href="${canonicalOrigin}/${locale}${route.path}"`,
        ),
        `${locale}${route.path}: canonical`,
      ).toBe(true);
      expect(html).not.toMatch(/<link[^>]+hreflang=/i);
      expect(html).toMatch(/name="robots" content="noindex, nofollow"/);
      expect(response.headers()["x-robots-tag"]).toBe("noindex, nofollow");
      expect(html).toContain("tel:+359898580098");
      expect(html).not.toMatch(
        /<iframe|googletagmanager\.com|fonts\.googleapis\.com/,
      );
      const jsonld = html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
      );
      expect(jsonld).toBeTruthy();
      const graph = JSON.parse(jsonld![1]) as {
        "@graph": Array<Record<string, unknown>>;
      };
      expect(graph["@graph"].some((node) => node["@type"] === "Person")).toBe(
        true,
      );
      expect(graph["@graph"].some((node) => node["@type"] === "Dentist")).toBe(
        true,
      );
      expect(jsonld![1]).not.toContain("[[");
      expect(jsonld![1]).not.toContain("nikolay_stanev@abv.bg");
      expect(jsonld![1]).not.toMatch(
        /AggregateRating|"Offer"|"Event"|openingHoursSpecification/,
      );
      if (route.path) expect(html).toContain('class="breadcrumbs"');
    });
  }
}

test("URL normalisation uses one locale-aware redirect and permanent trailing-slash redirects", async ({
  request,
}) => {
  for (const [from, to, status] of [
    ["/", "/bg", 307],
    ["/about", "/bg/about", 307],
    ["/services/endodontics", "/bg/services/endodontics", 307],
    ["/en/about/", "/en/about", 308],
    ["/fr/services/endodontics/", "/fr/services/endodontics", 308],
  ] as const) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(status);
    if (status === 307) {
      expect(response.headers()["cache-control"]).toMatch(/private.*no-store|no-store.*private/i);
      expect(response.headers().vary).toMatch(/cookie/i);
    }
    expect(new URL(response.headers().location, response.url()).pathname).toBe(
      to,
    );
    expect((await request.get(to, { maxRedirects: 0 })).status()).toBe(200);
  }
});

test("unknown locale, service and course return actual HTTP 404", async ({
  request,
}) => {
  for (const path of [
    "/de/about",
    "/en/missing-page",
    "/en/services/missing-service",
    "/fr/education/missing-course",
    "/ru/services/pediatric-dentistry",
    "/bg/courses",
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    const body = await response.text();
    expect(
      /<h1/.test(body),
      `${path}: custom server-rendered 404 heading`,
    ).toBe(true);
    expect(body).toMatch(/noindex/);
  }
});

test("preview sitemap is empty and robots allows reading noindex", async ({
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("<urlset");
  expect(await sitemap.text()).not.toContain("<loc>");
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/Allow: \/\s/);
  expect(await robots.text()).not.toMatch(/Sitemap:/i);
});

test("intent parameters do not change canonical metadata", async ({
  request,
}) => {
  const result = await request.get(
    "/en/appointment?intent=course&utm_source=fixture",
  );
  expect(await result.text()).toContain(
    `rel="canonical" href="${canonicalOrigin}/en/appointment"`,
  );
});

test("all four typographic Open Graph images have the requested dimensions", async ({
  request,
}) => {
  for (const locale of locales) {
    const response = await request.get(`/og/${locale}/home`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    const png = await response.body();
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  }
});

test("language switcher preserves the equivalent service page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en/services/endodontics");
  await page.locator("header.site-header .locale-switcher summary").click();
  const french = page.locator(
    'header.site-header .locale-options a[lang="fr"]',
  );
  await expect(french).toHaveAttribute("href", "/fr/services/endodontics");
  await french.click();
  await expect(page).toHaveURL(/\/fr\/services\/endodontics$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    getPage("fr", "endodontics").h1,
  );
});

test("services submenu works from the keyboard without hover", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  const menu = page.locator("header .services-dropdown");
  const trigger = menu.locator("summary");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("open", "");
  await expect(
    menu.locator('a[href="/en/services/endodontics"]'),
  ).toBeVisible();
  await expect(menu.locator('a[href="/en/first-visit"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open", "");
  await expect(trigger).toBeFocused();
  await trigger.press("Space");
  await menu.locator('a[href="/en/services/endodontics"]').click();
  await expect(page).toHaveURL(/\/en\/services\/endodontics$/);
});

test("skip link takes keyboard focus directly to main content", async ({
  page,
  browserName,
}) => {
  await page.goto("/en");
  // macOS Safari uses Option+Tab for links when full keyboard access is off.
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  const skip = page.getByRole("link", { name: "Skip to content", exact: true });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

for (const locale of locales) {
  test(`mobile menu supports Escape, focus return and navigation in ${locale}`, async ({
    page,
  }) => {
    const t = getMessages(locale);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    const trigger = page.getByRole("button", { name: t.menu, exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: t.menu });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("a[lang]")).toHaveCount(4);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await trigger.press("Enter");
    await expect(dialog).toBeVisible();
    await dialog.locator(`a[href="/${locale}/contact"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/contact$`));
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });
}

test("FAQ supports keyboard and multiple open answers, with content in server HTML", async ({
  page,
  request,
}) => {
  const content = getPage("en", "faq");
  const raw = await request.get("/en/faq");
  expect(await raw.text()).toContain(escapeHtml(content.faq[0].answer));
  await page.goto("/en/faq");
  const questions = page.locator(".faq-question");
  await questions.nth(0).focus();
  await page.keyboard.press("Enter");
  await expect(questions.nth(0)).toHaveAttribute("aria-expanded", "true");
  await questions.nth(1).focus();
  await page.keyboard.press("Space");
  await expect(questions.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(questions.nth(0)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".faq-answer").nth(0)).toBeVisible();
  await expect(page.locator(".faq-answer").nth(1)).toBeVisible();
});

test("address copy reports its result accessibly", async ({
  page,
  context,
  browserName,
}) => {
  // Clipboard permission descriptors are supported by Chromium only.
  if (browserName === "chromium")
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en/contact");
  if (browserName !== "chromium") {
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (value: string) => {
            (window as Window & { __copiedAddress?: string }).__copiedAddress =
              value;
          },
        },
      });
    });
  }
  await page.getByRole("button", { name: "Copy address", exact: true }).click();
  await expect(page.getByText("Address copied", { exact: true })).toBeVisible();
  const copied =
    browserName === "chromium"
      ? await page.evaluate(() => navigator.clipboard.readText())
      : await page.evaluate(
          () =>
            (window as Window & { __copiedAddress?: string }).__copiedAddress,
        );
  expect(copied).toBe(addresses.en);
});

test("ordinary appointment composer is available while legacy delivery API stays disabled", async ({
  page, request,
}) => {
  await page.goto("/en/appointment");
  await expect(page.locator("main .appointment-composer form")).toBeVisible();
  await expect(page.locator('main .appointment-composer input[name="name"]')).toBeVisible();
  await expect(page.locator('main .appointment-composer textarea[name="reason"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Prepare message", exact: true })).toBeVisible();
  await expect(page.locator('main a[href="tel:+359898580098"]:visible').first()).toBeVisible();
  const response = await request.post('/api/inquiries', {
    headers: { origin: new URL(page.url()).origin },
    data: { name: 'Browser fixture', contactMethod: 'email', email: 'fixture@example.test', locale: 'en', intent: 'patient', privacyAcknowledged: true },
  });
  expect(response.status()).toBe(503);
  expect((await response.json()).code).toBe('delivery_disabled');
});

test("a new visitor has no optional storage before choice; theme choice grants preferences without Google requests", async ({
  page,
  context,
}) => {
  const forbidden: string[] = [];
  const errors: string[] = [];
  context.on("request", (request) => {
    const url = new URL(request.url());
    if (
      /(^|\.)(google-analytics\.com|googletagmanager\.com|googleadservices\.com|doubleclick\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(
        url.hostname,
      )
    )
      forbidden.push(url.hostname);
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || /hydration/i.test(message.text()))
      errors.push(message.text());
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/en");
  const themeButton = page
    .locator("header.site-header")
    .getByRole("button", { name: "Theme", exact: true });
  await expect(themeButton).toBeEnabled();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  await expect(page.locator("#cc-main .cm")).not.toBeVisible();
  await themeButton.click();
  await page.getByRole("menuitemradio", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectThemePersisted(page, "dark");
  const savedConsent = (await context.cookies()).find(cookie => cookie.name === "stanev_consent");
  expect(JSON.parse(decodeURIComponent(savedConsent!.value)).categories).not.toContain("analytics");
  await page.goto("/fr/contact");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/en/appointment");
  await page.goto("about:blank");
  expect(forbidden).toEqual([]);
  expect(errors).toEqual([]);
});

test("light, dark and system choices are remembered and system follows OS", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  const themeButton = page
    .locator("header.site-header")
    .getByRole("button", { name: "Theme", exact: true });
  await expect(themeButton).toBeEnabled();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await themeButton.click();
  await page.getByRole("menuitemradio", { name: "Dark", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expectThemePersisted(page, "dark");
  await themeButton.click();
  await page
    .getByRole("menuitemradio", { name: "System", exact: true })
    .click();
  await expectThemePersisted(page, "system");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await themeButton.click();
  await expect(
    page.getByRole("menuitemradio", { name: "System", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await themeButton.click();
  await page.getByRole("menuitemradio", { name: "Light", exact: true }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expectThemePersisted(page, "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const theme of ["light", "dark"] as const) {
  for (const path of templates) {
    test(`axe ${theme} ${path || "home"}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(`/en${path}`);
      await page.evaluate(() => document.fonts.ready);
      await chooseTheme(page, "en", theme);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map((item) => ({
          id: item.id,
          impact: item.impact,
          description: item.description,
          nodes: item.nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  }
}

for (const locale of locales) {
  test(`core templates remain available without JavaScript in ${locale}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    for (const path of templates) {
      await page.goto(`${baseURL || "http://localhost:3001"}/${locale}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(
        page.locator('main a[href="tel:+359898580098"]').first(),
      ).toBeVisible();
    }
    await context.close();
  });
}
