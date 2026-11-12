import { mkdir } from "node:fs/promises";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { locales } from "../../src/content/routes";
import { chooseTheme } from "./helpers";

const templates = [
  { id: "home", suffix: "" },
  { id: "endodontics", suffix: "/services/endodontics" },
  { id: "children", suffix: "/children" },
  { id: "course", suffix: "/education/broken-instrument-removal" },
  { id: "contact", suffix: "/contact" },
];
const screenshotDirectory = path.resolve("docs/qa/screenshots");

for (const locale of locales) {
  for (const theme of ["light", "dark"] as const) {
    for (const width of [390, 1440]) {
      for (const template of templates) {
        test(`capture ${locale} ${theme} ${width} ${template.id}`, async ({
          page,
          browserName,
        }) => {
          test.skip(
            browserName !== "chromium",
            "The visual contact sheet is captured once in Chromium; route/accessibility coverage runs in all engines.",
          );
          await mkdir(screenshotDirectory, { recursive: true });
          await page.setViewportSize({
            width,
            height: width === 390 ? 844 : 1000,
          });
          await page.emulateMedia({
            colorScheme: theme,
            reducedMotion: "reduce",
          });
          const errors: string[] = [];
          page.on("pageerror", (error) => errors.push(error.message));
          page.on("console", (message) => {
            if (message.type() === "error" || /hydration/i.test(message.text()))
              errors.push(message.text());
          });
          await page.goto(`/${locale}${template.suffix}`);
          await page.evaluate(() => document.fonts.ready);
          await chooseTheme(page, locale, theme);
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            theme,
          );
          const dimensions = await page.evaluate(() => ({
            viewport: document.documentElement.clientWidth,
            content: document.documentElement.scrollWidth,
          }));
          expect(dimensions.content).toBeLessThanOrEqual(
            dimensions.viewport + 1,
          );
          expect(errors).toEqual([]);
          await page.screenshot({
            path: path.join(
              screenshotDirectory,
              `${locale}-${theme}-${width}-${template.id}.png`,
            ),
            fullPage: true,
            animations: "disabled",
          });
        });
      }
    }
  }
}

for (const width of [320, 375, 768, 1024]) {
  for (const locale of locales) {
    test(`all templates reflow ${locale} at ${width}px`, async ({
      page,
      browserName,
    }) => {
      test.skip(
        browserName !== "chromium",
        "Extended viewport matrix runs in Chromium.",
      );
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const template of templates) {
        await page.goto(`/${locale}${template.suffix}`);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(
          overflow,
          `${locale}${template.suffix} at ${width}px`,
        ).toBeLessThanOrEqual(1);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
    });
  }
}

test("all templates reflow at the CSS viewport equivalent of 200 percent browser zoom", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "The additional browser-zoom viewport check runs in Chromium.",
  );
  // Browser zoom at 200% halves the CSS viewport of a 1440 x 1000 display.
  // CSS zoom/pinch scaling does not emulate media queries and is not used here.
  await page.setViewportSize({ width: 720, height: 500 });
  for (const template of templates) {
    await page.goto(`/fr${template.suffix}`);
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(
      dimensions.scroll,
      `200% zoom viewport on ${template.suffix || "home"}`,
    ).toBeLessThanOrEqual(dimensions.inner + 1);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});
