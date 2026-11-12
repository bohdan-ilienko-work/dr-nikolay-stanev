import { expect, test } from "@playwright/test";
import { locales } from "../../src/content/routes";
import { getMessages, getPage } from "./helpers";

const sourceHosts = new Set([
  "www.mu-varna.bg",
  "dentiko.bg",
  "mdcprofandreeva.com",
  "apriori-academy.com",
  "bsadm.org",
]);

for (const locale of locales) {
  test(`qualifications have real source links and are reachable from both navigations in ${locale}`, async ({
    page,
  }) => {
    const destination = `/${locale}/about/qualifications`;
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/${locale}`);
    const summary = page.locator("header .about-dropdown summary");
    await summary.click();
    await expect(
      page.locator(`header .about-dropdown a[href="${destination}"]`),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(summary).toBeFocused();
    await expect(page.locator("header .about-dropdown")).not.toHaveAttribute(
      "open",
      "",
    );
    await summary.click();
    await page
      .locator(`header .about-dropdown a[href="${destination}"]`)
      .click();
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      getPage(locale, "qualifications").h1,
    );
    expect(
      await page.locator(".credentials-entry").count(),
    ).toBeGreaterThanOrEqual(3);
    const links = await page
      .locator(".credentials-sources a")
      .evaluateAll((elements) =>
        elements.map((element) => ({
          href: (element as HTMLAnchorElement).href,
          target: element.getAttribute("target"),
          rel: element.getAttribute("rel"),
        })),
      );
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const link of links) {
      const url = new URL(link.href);
      expect(url.protocol).toBe("https:");
      expect(sourceHosts.has(url.hostname), url.hostname).toBe(true);
      expect(link.target).toBe("_blank");
      expect(link.rel).toContain("noopener");
    }
    await expect(page.locator(".credentials-document-link")).toHaveAttribute(
      "href",
      /https:\/\/www\.mu-varna\.bg\/.*AVTOREFERAT_D-r_STANEV_2022\.pdf$/,
    );
    const preview = page.locator(".credentials-document img");
    await preview.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        preview.evaluate(
          (element) => (element as HTMLImageElement).naturalWidth,
        ),
      )
      .toBeGreaterThan(0);
    await expect(preview).toHaveAttribute("alt", /\S/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(`/${locale}/about`);
    const copy = getMessages(locale);
    await page.getByRole("button", { name: copy.menu, exact: true }).click();
    await page.locator(`.mobile-dialog a[href="${destination}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      getPage(locale, "qualifications").h1,
    );
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
  });
}
