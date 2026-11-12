import { test, expect, type Page } from "@playwright/test";
import { inquiryMessages } from "../../src/components/forms/messages";
import { consentCopy } from "../../src/components/consent/translations";

const GOOGLE =
  /google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com/;
const googleRequests = new WeakMap<Page, string[]>();
const phoneInput = "+1 (202) 555-0123";
const normalizedPhone = "+12025550123";
const syntheticName = "  Élodie D’A\u0301ngelo  ";
const syntheticEmail = "demo.patient@example.test";

function form(page: Page) {
  return page.locator("form[data-state]");
}
function status(page: Page) {
  return form(page).getByRole("status");
}

async function openForm(
  page: Page,
  locale: "bg" | "ru" | "en" | "fr" = "en",
  query = "",
) {
  const hasExistingDecision = (await page.context().cookies()).some(
    (cookie) => cookie.name === "stanev_consent",
  );
  await page.goto(`/${locale}/appointment${query}`);
  await expect(
    page.getByRole("button", {
      name: consentCopy[locale].settings,
      exact: true,
    }),
  ).toBeEnabled();
  const rejectOptional = page
    .getByRole("button", { name: consentCopy[locale].reject, exact: true })
    .first();
  // A fresh context needs an explicit wait for the asynchronous CMP mount.
  // Later route changes within the same scenario retain the recorded refusal.
  if (!hasExistingDecision) {
    await expect(rejectOptional).toBeVisible();
    await rejectOptional.click();
  }
  await expect(page.locator("#cc-main .cm")).toBeHidden();
  await expect(form(page)).toBeVisible();
}

async function fillValid(page: Page, method: "phone" | "email" = "email") {
  await form(page).locator('[name="name"]').fill(syntheticName);
  await form(page).locator('[name="contactMethod"]').selectOption(method);
  await form(page)
    .locator(`[name="${method}"]`)
    .fill(method === "phone" ? phoneInput : `  ${syntheticEmail}  `);
  await form(page).locator('[name="privacyAcknowledged"]').check();
}

async function assertNoPersonalStorage(page: Page) {
  const values = await page.evaluate(() => ({
    local: Object.values(localStorage),
    session: Object.values(sessionStorage),
    cookie: document.cookie,
    events:
      (window as Window & { __stanevMockEvents?: unknown[] })
        .__stanevMockEvents || [],
  }));
  const stored = JSON.stringify(values);
  expect(stored).not.toContain(syntheticEmail);
  expect(stored).not.toContain("Élodie");
  expect(stored).not.toContain(normalizedPhone);
  expect(values.events).toEqual([]);
  expect(new URL(page.url()).searchParams.has("name")).toBe(false);
  expect(new URL(page.url()).searchParams.has("phone")).toBe(false);
  expect(new URL(page.url()).searchParams.has("email")).toBe(false);
}

test.beforeEach(async ({ page, context }) => {
  const requests: string[] = [];
  googleRequests.set(page, requests);
  page.on("request", (request) => {
    if (GOOGLE.test(request.url())) requests.push(request.url());
  });
  await context.route(GOOGLE, (route) => route.abort());
});

test.afterEach(async ({ page, context }) => {
  expect(
    (await context.cookies()).some((cookie) => cookie.name.startsWith("_ga")),
  ).toBe(false);
  await page.close();
  expect(googleRequests.get(page) || []).toEqual([]);
});

for (const locale of ["bg", "ru", "en", "fr"] as const) {
  test(`mock form has translated labels, policy and validation in ${locale}`, async ({
    page,
  }) => {
    const t = inquiryMessages[locale];
    let submissions = 0;
    page.on("request", (request) => {
      if (request.url().endsWith("/api/inquiries")) submissions += 1;
    });
    await openForm(page, locale);
    await expect(
      page.getByRole("heading", { name: t.title, exact: true }),
    ).toBeVisible();
    await expect(page.getByText(t.mock, { exact: true })).toBeVisible();
    await expect(form(page).getByLabel(t.name, { exact: true })).toBeVisible();
    await expect(
      form(page).getByLabel(t.method, { exact: true }),
    ).toBeVisible();
    await expect(
      form(page).getByLabel(t.language, { exact: true }),
    ).toHaveValue(locale);
    await expect(form(page).getByLabel(t.intent, { exact: true })).toHaveValue(
      "patient",
    );
    await expect(
      form(page).locator('[name="privacyAcknowledged"]'),
    ).not.toBeChecked();
    await expect(
      form(page).getByRole("link", { name: t.privacyLink, exact: true }),
    ).toHaveAttribute("href", `/${locale}/privacy`);
    expect(
      await form(page)
        .locator('textarea, input[type="file"], input[type="date"]')
        .count(),
    ).toBe(0);
    await form(page)
      .getByRole("button", { name: t.submit, exact: true })
      .click();
    await expect(form(page)).toHaveAttribute("data-state", "validation-error");
    await expect(form(page).locator('[name="name"]')).toBeFocused();
    await expect(status(page)).toHaveText(t.validation);
    await expect(status(page)).toHaveAttribute("aria-live", "polite");
    await expect(
      form(page).getByText(t.invalidName, { exact: true }),
    ).toBeVisible();
    expect(submissions).toBe(0);
    await assertNoPersonalStorage(page);
  });
}

test("client validation focuses name, phone, email and unchecked privacy without a request", async ({
  page,
}) => {
  await openForm(page);
  let submissions = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/inquiries")) submissions += 1;
  });
  const submit = form(page).getByRole("button", {
    name: inquiryMessages.en.submit,
    exact: true,
  });
  await submit.click();
  await expect(form(page).locator('[name="name"]')).toBeFocused();
  await form(page).locator('[name="name"]').fill(syntheticName);
  await form(page).locator('[name="phone"]').fill("123");
  await submit.click();
  await expect(form(page).locator('[name="phone"]')).toBeFocused();
  await expect(form(page).locator('[name="phone"]')).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  const phoneError = await form(page)
    .locator('[name="phone"]')
    .getAttribute("aria-describedby");
  expect(phoneError).toContain("phone-error");
  await form(page).locator('[name="phone"]').fill(phoneInput);
  await submit.click();
  await expect(
    form(page).locator('[name="privacyAcknowledged"]'),
  ).toBeFocused();
  await expect(
    form(page).getByText(inquiryMessages.en.invalidPrivacy, { exact: true }),
  ).toBeVisible();
  await form(page).locator('[name="contactMethod"]').selectOption("email");
  await expect(form(page).locator('[name="phone"]')).toHaveCount(0);
  await form(page).locator('[name="email"]').fill("invalid-email");
  await submit.click();
  await expect(form(page).locator('[name="email"]')).toBeFocused();
  await expect(
    form(page).getByText(inquiryMessages.en.invalidEmail, { exact: true }),
  ).toBeVisible();
  await form(page).locator('[name="email"]').fill(syntheticEmail);
  await submit.click();
  await expect(
    form(page).locator('[name="privacyAcknowledged"]'),
  ).toBeFocused();
  expect(submissions).toBe(0);
});

test("real mock endpoint receives normalized Unicode and telephone and retains no personal data", async ({
  page,
}) => {
  await openForm(page);
  await page
    .getByRole("button", { name: consentCopy.en.settings, exact: true })
    .click();
  await expect(page.locator("#cc-main .pm")).toBeVisible();
  await page
    .locator('#cc-main input[value="analytics"]')
    .setChecked(true, { force: true });
  const consentRecorded = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/consent") &&
      response.request().postDataJSON()?.categories.analytics === true,
  );
  await page
    .getByRole("button", { name: consentCopy.en.save, exact: true })
    .click();
  expect((await consentRecorded).status()).toBe(200);
  await fillValid(page, "phone");
  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/api/inquiries"),
  );
  await form(page)
    .getByRole("button", { name: inquiryMessages.en.submit, exact: true })
    .click();
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    ok: true,
    mode: "mock",
    accepted: false,
    code: "mock_success",
  });
  const payload = response.request().postDataJSON();
  expect(payload).toEqual({
    name: syntheticName.trim().normalize("NFC"),
    contactMethod: "phone",
    phone: normalizedPhone,
    locale: "en",
    intent: "patient",
    privacyAcknowledged: true,
  });
  expect(Object.keys(payload).sort()).toEqual([
    "contactMethod",
    "intent",
    "locale",
    "name",
    "phone",
    "privacyAcknowledged",
  ]);
  await expect(form(page)).toHaveAttribute("data-state", "mock-success");
  await expect(status(page)).toHaveText(inquiryMessages.en.success);
  await expect(status(page)).not.toContainText(inquiryMessages.en.accepted);
  await expect(form(page).locator('[name="name"]')).toHaveValue("");
  await expect(form(page).locator('[name="phone"]')).toHaveValue("");
  await assertNoPersonalStorage(page);
});

test("course and event URL intents send only their whitelisted organisational context", async ({
  page,
}) => {
  for (const intent of ["course", "event"] as const) {
    await openForm(page, "en", `?intent=${intent}`);
    await expect(form(page).locator('[name="intent"]')).toHaveValue(intent);
    await fillValid(page);
    const responsePromise = page.waitForResponse((response) =>
      response.url().endsWith("/api/inquiries"),
    );
    await form(page)
      .getByRole("button", { name: inquiryMessages.en.submit, exact: true })
      .click();
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    const payload = response.request().postDataJSON();
    expect(payload.intent).toBe(intent);
    expect(payload.email).toBe(syntheticEmail);
    expect(payload).not.toHaveProperty("phone");
    if (intent === "course")
      expect(payload.courseId).toBe("broken-instrument-removal");
    else expect(payload).not.toHaveProperty("courseId");
    await expect(status(page)).toHaveText(inquiryMessages.en.success);
    expect(new URL(page.url()).search).toBe(`?intent=${intent}`);
    await assertNoPersonalStorage(page);
  }
  await openForm(page, "en", "?intent=unapproved-course");
  await expect(form(page).locator('[name="intent"]')).toHaveValue("patient");
});

test("pending submission cannot be duplicated and remains independent from navigation", async ({
  page,
}) => {
  await openForm(page);
  await fillValid(page);
  let submissions = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/inquiries", async (route) => {
    submissions += 1;
    await gate;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        mode: "mock",
        accepted: false,
        code: "mock_success",
      }),
    });
  });
  await form(page)
    .getByRole("button", { name: inquiryMessages.en.submit, exact: true })
    .click();
  await expect(form(page)).toHaveAttribute("data-state", "submitting");
  await expect(
    form(page).getByRole("button", {
      name: inquiryMessages.en.submitting,
      exact: true,
    }),
  ).toBeDisabled();
  await expect(status(page)).toHaveText(inquiryMessages.en.submitting);
  await form(page).evaluate((element) => {
    element.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    element.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
  });
  expect(submissions).toBe(1);
  await expect(
    page.locator('main a[href="tel:+359898580098"]').first(),
  ).toBeVisible();
  release();
  await expect(form(page)).toHaveAttribute("data-state", "mock-success");
  expect(submissions).toBe(1);
});

for (const failure of [
  {
    status: 400,
    body: {
      ok: false,
      code: "validation_error",
      fields: { email: "invalid", untrustedField: "invalid" },
    },
    state: "validation-error",
    text: inquiryMessages.en.validation,
  },
  {
    status: 422,
    body: { ok: false, code: "unprocessable" },
    state: "delivery-error",
    text: inquiryMessages.en.deliveryError,
  },
  {
    status: 429,
    body: { ok: false, code: "rate_limited" },
    state: "rate-limited",
    text: inquiryMessages.en.rateLimited,
  },
  {
    status: 503,
    body: { ok: false, code: "delivery_unavailable" },
    state: "delivery-error",
    text: inquiryMessages.en.deliveryError,
  },
] as const) {
  test(`safe server ${failure.status} response produces an announced ${failure.state} state`, async ({
    page,
  }) => {
    await openForm(page);
    await fillValid(page);
    await page.route("**/api/inquiries", (route) =>
      route.fulfill({
        status: failure.status,
        contentType: "application/json",
        headers: { "Retry-After": "60" },
        body: JSON.stringify(failure.body),
      }),
    );
    await form(page)
      .getByRole("button", { name: inquiryMessages.en.submit, exact: true })
      .click();
    await expect(form(page)).toHaveAttribute("data-state", failure.state);
    await expect(status(page)).toHaveText(failure.text);
    await expect(status(page)).toHaveAttribute("aria-live", "polite");
    await expect(status(page)).not.toContainText(syntheticEmail);
    await expect(
      form(page).getByRole("button", {
        name: inquiryMessages.en.submit,
        exact: true,
      }),
    ).toBeEnabled();
    if (failure.status === 400) {
      await expect(form(page).locator('[name="email"]')).toBeFocused();
      await expect(form(page).locator('[name="email"]')).toHaveAttribute(
        "aria-invalid",
        "true",
      );
      await expect(
        form(page).getByText(inquiryMessages.en.invalidEmail, { exact: true }),
      ).toBeVisible();
      await expect(
        form(page).getByText("untrustedField", { exact: true }),
      ).toHaveCount(0);
    }
    await assertNoPersonalStorage(page);
  });
}

test("network failure announces no delivery and leaves contacts available", async ({
  page,
}) => {
  await openForm(page);
  await fillValid(page);
  await page.route("**/api/inquiries", (route) => route.abort("failed"));
  await form(page)
    .getByRole("button", { name: inquiryMessages.en.submit, exact: true })
    .click();
  await expect(form(page)).toHaveAttribute("data-state", "delivery-error");
  await expect(status(page)).toHaveText(inquiryMessages.en.deliveryError);
  await expect(
    page.locator('main a[href="tel:+359898580098"]').first(),
  ).toBeVisible();
  await assertNoPersonalStorage(page);
});
