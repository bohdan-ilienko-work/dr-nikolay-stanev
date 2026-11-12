import { test, expect, type Page } from "@playwright/test";
import { appointmentMessages } from "../../src/components/appointment/messages";
import { getMessages } from "./helpers";
import type { Locale } from "../../src/content/routes";

const requests = new WeakMap<Page, string[]>();
const external = new WeakMap<Page, string[]>();
const GOOGLE =
  /google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com/;
const fakeName = "Élodie D’A\u0301ngelo";
const fakeEmail = "draft.patient@example.test";
const note =
  "A short organisational question.\n<img src=x onerror=alert(1)> &bcc=other@example.test";
const modal = (page: Page) => page.locator(".appointment-dialog");

async function openModal(page: Page, locale: Locale = "en") {
  await page.goto(`/${locale}`);
  await page
    .locator(`a[href="/${locale}/appointment"]:visible`)
    .first()
    .click();
  await expect(modal(page)).toBeVisible();
  await expect(
    modal(page).getByLabel(appointmentMessages[locale].name, { exact: true }),
  ).toBeFocused();
}

test.beforeEach(async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const posts: string[] = [];
  const google: string[] = [];
  requests.set(page, posts);
  external.set(page, google);
  page.on("request", (request) => {
    if (request.method() === "POST")
      posts.push(new URL(request.url()).pathname);
    if (GOOGLE.test(request.url())) google.push(request.url());
  });
  await context.route(GOOGLE, (route) => route.abort());
});

test.afterEach(async ({ page }) => {
  await page.close();
  expect(requests.get(page) || []).toEqual([]);
  expect(external.get(page) || []).toEqual([]);
});

for (const locale of ["bg", "ru", "en", "fr"] as const) {
  test(`appointment modal labels, validation and initial focus are localized in ${locale}`, async ({
    page,
  }) => {
    const copy = appointmentMessages[locale];
    await openModal(page, locale);
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    await expect(
      modal(page).getByRole("heading", { name: copy.modalTitle, exact: true }),
    ).toBeVisible();
    await expect(
      modal(page).getByLabel(copy.communicationLocale, { exact: true }),
    ).toHaveValue(locale);
    await expect(
      modal(page).getByLabel(copy.reason, { exact: true }),
    ).toHaveAttribute("maxlength", "500");
    await expect(
      modal(page).locator('[name="privacyAcknowledged"]'),
    ).not.toBeChecked();
    await modal(page)
      .getByRole("button", { name: copy.prepare, exact: true })
      .click();
    await expect(
      modal(page).getByLabel(copy.name, { exact: true }),
    ).toBeFocused();
    await expect(
      modal(page).getByText(copy.invalidName, { exact: true }),
    ).toBeVisible();
    await expect(modal(page).getByRole("status")).toHaveText(
      copy.validationSummary,
    );
    await page.keyboard.press("Escape");
    await expect(modal(page)).toBeHidden();
  });
}

test("draft preview is manual, safely encoded, editable and cleared after closing", async ({
  page,
}) => {
  const copy = appointmentMessages.en;
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          (window as Window & { __copiedDraft?: string }).__copiedDraft = value;
        },
      },
    });
  });
  await openModal(page);
  await modal(page).getByLabel(copy.name, { exact: true }).fill(fakeName);
  await modal(page)
    .getByLabel(copy.contactMethod, { exact: true })
    .selectOption("email");
  await modal(page).getByLabel(copy.email, { exact: true }).fill("invalid");
  await modal(page)
    .getByRole("button", { name: copy.prepare, exact: true })
    .click();
  await expect(
    modal(page).getByLabel(copy.email, { exact: true }),
  ).toBeFocused();
  await modal(page).getByLabel(copy.email, { exact: true }).fill(fakeEmail);
  await modal(page).getByLabel(copy.reason, { exact: true }).fill(note);
  await modal(page)
    .getByRole("button", { name: copy.prepare, exact: true })
    .click();
  await expect(
    modal(page).locator('[name="privacyAcknowledged"]'),
  ).toBeFocused();
  await modal(page).locator('[name="privacyAcknowledged"]').check();
  await modal(page)
    .getByRole("button", { name: copy.prepare, exact: true })
    .click();
  await expect(
    modal(page).getByRole("heading", { name: copy.previewTitle, exact: true }),
  ).toBeFocused();
  await expect(
    modal(page).getByText(copy.previewIntro, { exact: true }),
  ).toBeVisible();
  const href = await modal(page)
    .getByRole("link", { name: copy.openEmail, exact: true })
    .getAttribute("href");
  const mailto = new URL(href!);
  expect(mailto.protocol).toBe("mailto:");
  expect([...mailto.searchParams.keys()]).toEqual(["subject", "body"]);
  expect(mailto.searchParams.get("body")).toContain(fakeName.normalize("NFC"));
  expect(mailto.searchParams.get("body")).toContain(fakeEmail);
  expect(mailto.searchParams.get("body")).toContain(note);
  expect(mailto.searchParams.has("bcc")).toBe(false);
  expect(
    await modal(page)
      .locator(".composer-template img, .composer-template script")
      .count(),
  ).toBe(0);
  await expect(
    modal(page).getByRole("link", { name: copy.call, exact: true }),
  ).toHaveAttribute("href", "tel:+359898580098");
  await modal(page)
    .getByRole("button", { name: copy.copy, exact: true })
    .click();
  await expect(modal(page).getByRole("status")).toHaveText(copy.copyDone);
  expect(
    await page.evaluate(
      () => (window as Window & { __copiedDraft?: string }).__copiedDraft,
    ),
  ).toContain(fakeEmail);
  await modal(page)
    .getByRole("button", { name: copy.edit, exact: true })
    .click();
  await expect(modal(page).getByLabel(copy.name, { exact: true })).toHaveValue(
    fakeName,
  );
  await expect(
    modal(page).getByLabel(copy.reason, { exact: true }),
  ).toHaveValue(note);
  const browserStorage = await page.evaluate(() =>
    JSON.stringify({
      local: Object.values(localStorage),
      session: Object.values(sessionStorage),
      cookies: document.cookie,
    }),
  );
  expect(browserStorage).not.toContain(fakeEmail);
  expect(browserStorage).not.toContain("Élodie");
  expect(page.url()).not.toContain(fakeEmail);
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __stanevMockEvents?: unknown[] })
          .__stanevMockEvents || [],
    ),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(modal(page)).toBeHidden();
  await page.locator('a[href="/en/appointment"]:visible').first().click();
  await expect(
    modal(page).getByLabel(copy.name, { exact: true }),
  ).toBeFocused();
  await expect(modal(page).getByLabel(copy.name, { exact: true })).toHaveValue(
    "",
  );
  await expect(
    modal(page).getByLabel(copy.reason, { exact: true }),
  ).toHaveValue("");
  await expect(
    modal(page).locator('[name="privacyAcknowledged"]'),
  ).not.toBeChecked();
});

test("all visible home appointment links open the same modal and return focus without navigation", async ({
  page,
}) => {
  await page.goto("/en");
  const links = page.locator('a[href="/en/appointment"]:visible:not([inert] *)');
  const count = await links.count();
  expect(count).toBeGreaterThanOrEqual(3);
  for (let index = 0; index < count; index += 1) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute("href", "/en/appointment");
    await link.click();
    await expect(modal(page)).toBeVisible();
    await expect(page).toHaveURL(/\/en$/);
    await page.keyboard.press("Escape");
    await expect(modal(page)).toBeHidden();
    await expect(link).toBeFocused();
  }
});

test("an empty optional email still prepares a manual draft without an empty email line", async ({
  page,
}) => {
  const copy = appointmentMessages.en;
  await openModal(page);
  await modal(page).getByLabel(copy.name, { exact: true }).fill(fakeName);
  await modal(page)
    .getByLabel(copy.contactMethod, { exact: true })
    .selectOption("email");
  await expect(
    modal(page).getByLabel(copy.email, { exact: true }),
  ).not.toHaveAttribute("required", "");
  await expect(
    modal(page).getByText(copy.emailHint, { exact: true }),
  ).toBeVisible();
  await modal(page).locator('[name="privacyAcknowledged"]').check();
  await modal(page)
    .getByRole("button", { name: copy.prepare, exact: true })
    .click();
  await expect(
    modal(page).getByRole("heading", { name: copy.previewTitle, exact: true }),
  ).toBeVisible();
  const href = await modal(page)
    .getByRole("link", { name: copy.openEmail, exact: true })
    .getAttribute("href");
  const draft = new URL(href!);
  expect(draft.protocol).toBe("mailto:");
  expect(draft.searchParams.get("body")).not.toContain(
    `${copy.templateEmail}:`,
  );
  expect(draft.searchParams.get("body")).toContain(fakeName.normalize("NFC"));
});

test("standalone URLs whitelist course/event context after hydration", async ({
  page,
}) => {
  for (const [query, expected] of [
    ["course", "course"],
    ["event", "event"],
    ["unknown", "patient"],
  ]) {
    await page.goto(`/en/appointment?intent=${query}`);
    const composer = page.locator(".appointment-composer");
    test.skip(
      (await composer.count()) === 0,
      "Mock transport deliberately retains the legacy form; default production QA covers the standalone composer.",
    );
    await expect(
      composer.getByLabel(appointmentMessages.en.intent, { exact: true }),
    ).toHaveValue(expected);
    await expect(modal(page)).toBeHidden();
  }
});

test("mobile menu hands off to the modal, traps focus and returns to the menu trigger", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  const menu = page.getByRole("button", {
    name: getMessages("en").menu,
    exact: true,
  });
  await menu.click();
  await page
    .locator('.mobile-dialog a[href="/en/appointment"]')
    .first()
    .click();
  await expect(page.locator(".mobile-dialog")).toBeHidden();
  await expect(modal(page)).toBeVisible();
  await expect(
    modal(page).getByLabel(appointmentMessages.en.name, { exact: true }),
  ).toBeFocused();
  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press("Tab");
    expect(
      await modal(page).evaluate((dialog) =>
        dialog.contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(modal(page)).toBeHidden();
  await expect(menu).toBeFocused();
  expect(
    await page.locator("html").getAttribute("data-appointment-open"),
  ).toBeNull();
});

test("the dialog is centered, scrollable and free of horizontal overflow from 320 to 1440 pixels", async ({
  page,
}) => {
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openModal(page, "fr");
    const box = await modal(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(10);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width - 10);
    expect(Math.abs(box!.x - (width - box!.width) / 2)).toBeLessThanOrEqual(2);
    expect(
      await modal(page).evaluate(
        (dialog) => dialog.scrollWidth - dialog.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await modal(page).evaluate((dialog) => {
      dialog.scrollTop = dialog.scrollHeight;
    });
    await expect(
      modal(page).locator(".appointment-dialog-close"),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal(page)).toBeHidden();
  }
});

test("without JavaScript the ordinary URL and telephone work while the draft cannot submit fields", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 1000 },
  });
  try {
    const page = await context.newPage();
    const posts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST") posts.push(request.url());
    });
    await page.goto(`${baseURL}/en`);
    await page.locator('a[href="/en/appointment"]:visible').first().click();
    await expect(page).toHaveURL(/\/en\/appointment$/);
    const composer = page.locator(".appointment-composer");
    test.skip(
      (await composer.count()) === 0,
      "The transport mock route is a separate legacy-form test fixture.",
    );
    await expect(
      composer.getByText(appointmentMessages.en.noScript, { exact: false }),
    ).toBeVisible();
    await expect(composer.locator('[name="name"]')).toBeDisabled();
    await expect(
      composer.getByRole("button", {
        name: appointmentMessages.en.prepare,
        exact: true,
      }),
    ).toBeDisabled();
    await expect(
      composer.locator('a[href="tel:+359898580098"]').first(),
    ).toBeVisible();
    await expect(composer.locator("form")).toHaveAttribute("method", "dialog");
    const url = page.url();
    await page.waitForLoadState("networkidle");
    const submissionHttp: string[] = [];
    page.on("request", (request) => {
      if (/^https?:/.test(request.url())) submissionHttp.push(request.url());
    });
    // Firefox rejects method=dialog outside a dialog with a native exception.
    // Both rejection and a no-op are safe; neither may initiate GET or POST.
    await composer.locator("form").evaluate((form) => {
      try {
        (form as HTMLFormElement).submit();
      } catch {
        /* A native rejection is permitted; network and URL are checked below. */
      }
    });
    await page.waitForLoadState("networkidle");
    expect(page.url()).toBe(url);
    expect(posts).toEqual([]);
    expect(submissionHttp).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a new-tab appointment link retains its ordinary route fallback", async ({
  page,
  context,
}) => {
  await page.goto("/en");
  const link = page.locator('a[href="/en/appointment"]:visible').first();
  await link.evaluate((anchor) => {
    (anchor as HTMLAnchorElement).target = "_blank";
  });
  const next = context.waitForEvent("page");
  await link.click();
  const popup = await next;
  await expect(popup).toHaveURL(/\/en\/appointment$/);
  await expect(modal(page)).toBeHidden();
  await expect(page).toHaveURL(/\/en$/);
  await popup.close();
});
