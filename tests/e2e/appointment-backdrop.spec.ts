import { expect, test } from "@playwright/test";
import { appointmentMessages } from "../../src/components/appointment/messages";

for (const viewport of [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
]) {
  test(`appointment backdrop closes only an outside-started click at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const copy = appointmentMessages.en;
    const personalRequests: string[] = [];
    page.on("request", (request) => {
      if (
        request.url().includes("/api/inquiries") ||
        /google-analytics\.com|googletagmanager\.com/.test(request.url())
      )
        personalRequests.push(request.url());
    });
    await page.goto("/en");
    const trigger = page
      .locator('main a[href="/en/appointment"]:visible')
      .first();
    await trigger.click();
    const dialog = page.locator(".appointment-dialog");
    const name = dialog.getByLabel(copy.name, { exact: true });
    await expect(name).toBeFocused();
    await name.fill("Élodie Backdrop");

    // Padding is part of the dialog, even when the click misses every control.
    await dialog
      .locator(".appointment-dialog-header")
      .click({ position: { x: 8, y: 8 } });
    await expect(dialog).toBeVisible();
    await expect(name).toHaveValue("Élodie Backdrop");

    // A selection or drag that started in a field must not dismiss the draft.
    const inputBounds = await name.boundingBox();
    expect(inputBounds).not.toBeNull();
    await page.mouse.move(
      inputBounds!.x + inputBounds!.width / 2,
      inputBounds!.y + inputBounds!.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(2, viewport.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await expect(name).toHaveValue("Élodie Backdrop");

    await dialog
      .getByLabel(copy.contactMethod, { exact: true })
      .selectOption("email");
    await dialog
      .getByLabel(copy.reason, { exact: true })
      .fill("Private organisational question.");
    await dialog.locator('[name="privacyAcknowledged"]').check();
    await dialog
      .getByRole("button", { name: copy.prepare, exact: true })
      .click();
    await expect(
      dialog.getByRole("heading", { name: copy.previewTitle, exact: true }),
    ).toBeVisible();

    // This is an actual outside pointerdown/click, not a synthetic close event.
    await page.mouse.click(2, viewport.height / 2);
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-appointment-open",
      "true",
    );
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
      "hidden",
    );
    await expect(page).toHaveURL(/\/en$/);

    await trigger.click();
    await expect(name).toBeFocused();
    await expect(name).toHaveValue("");
    await expect(dialog.getByLabel(copy.reason, { exact: true })).toHaveValue(
      "",
    );
    await expect(
      dialog.locator('[name="privacyAcknowledged"]'),
    ).not.toBeChecked();
    await expect(dialog.locator(".composer-preview")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    expect(personalRequests).toEqual([]);
  });
}
