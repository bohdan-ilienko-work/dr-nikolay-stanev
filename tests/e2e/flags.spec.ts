import { test, expect, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { languageNames } from '../../src/messages/language';
import { locales, type Locale } from '../../src/content/routes';
import { getMessages, getPage, chooseTheme, expectThemePersisted, waitForStableVisuals } from './helpers';

const colors: Record<Locale, string> = { bg: '#fff', ru: '#fff', en: '#012169', fr: '#002395' };

async function expectFlag(flag: Locator, locale: Locale) {
  await expect(flag).toHaveCount(1);
  await expect(flag).toHaveAttribute('viewBox', '0 0 24 16');
  await expect(flag).toHaveAttribute('aria-hidden', 'true');
  await expect(flag).toHaveAttribute('focusable', 'false');
  await expect(flag.locator('path').first()).toHaveAttribute('fill', colors[locale]);
  const size = await flag.boundingBox();
  expect(size?.width).toBe(24);
  expect(size?.height).toBe(16);
}

async function expectLanguageLinks(container: Locator, suffix: string) {
  const links = container.locator('a[lang]');
  await expect(links).toHaveCount(4);
  for (const locale of locales) {
    const link = container.locator(`a[lang="${locale}"]`);
    await expect(link).toHaveText(languageNames[locale]);
    await expect(link).toHaveAttribute('translate', 'no');
    await expect(link).toHaveAttribute('href', `/${locale}${suffix}`);
    await expectFlag(link.locator('svg.locale-flag'), locale);
    const box = await link.boundingBox();
    // Transform matrices can introduce sub-millionth CSS-pixel rounding.
    expect(box?.height).toBeGreaterThanOrEqual(43.99);
    expect(box?.width).toBeGreaterThanOrEqual(43.99);
    expect(/\p{Regional_Indicator}/u.test(await link.innerText())).toBe(false);
  }
}

for (const locale of locales) {
  test(`desktop SVG language cues and equivalent navigation ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/${locale}/services/endodontics`);
    const summary = page.locator('header .locale-switcher summary');
    await expectFlag(summary.locator('svg.locale-flag'), locale);
    await summary.click();
    await expectLanguageLinks(page.locator('header .locale-options'), '/services/endodontics');
    await summary.press('Escape');
    await expect(summary).toBeFocused();
    await expectLanguageLinks(page.locator('footer .footer-languages'), '/services/endodontics');
    await summary.click();
    const next = locale === 'fr' ? 'en' : 'fr';
    await page.locator(`header .locale-options a[lang="${next}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${next}/services/endodontics$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(getPage(next, 'endodontics').h1);
    await expectFlag(page.locator('header .locale-switcher summary svg.locale-flag'), next);
  });

  for (const width of [320, 390]) {
    test(`mobile SVG language choices ${locale} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}/services/endodontics`);
      const text = getMessages(locale);
      const trigger = page.getByRole('button', { name: text.menu, exact: true });
      await trigger.click();
      const dialog = page.getByRole('dialog', { name: text.menu });
      await expectLanguageLinks(dialog.locator('.mobile-languages'), '/services/endodontics');
      expect(await dialog.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(dialog).not.toBeVisible();
      await trigger.click();
      const next = locale === 'en' ? 'bg' : 'en';
      await dialog.locator(`.mobile-languages a[lang="${next}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${next}/services/endodontics$`));
      await expect(page.locator('html')).toHaveAttribute('lang', next);
    });
  }

  test(`header reflow and 44px controls across six widths ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${locale} at ${width}px`).toBeLessThanOrEqual(1);
      const targets = await page.locator('header.site-header').evaluate(header => Array.from(header.querySelectorAll('a,button,summary')).flatMap(element => {
        const rect = element.getBoundingClientRect();
        return rect.width && rect.height ? [{ width: rect.width, height: rect.height, left: rect.left, right: rect.right, label: element.textContent?.trim().slice(0, 40) || element.getAttribute('aria-label') }] : [];
      }));
      for (const target of targets) {
        expect(target.width, `${width}px ${target.label}`).toBeGreaterThanOrEqual(43.5);
        expect(target.height, `${width}px ${target.label}`).toBeGreaterThanOrEqual(43.5);
        expect(target.left).toBeGreaterThanOrEqual(-1);
        expect(target.right).toBeLessThanOrEqual(width + 1);
      }
    }
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`flag controls home accessibility ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/en');
    await chooseTheme(page, 'en', theme);
    await page.locator('header .locale-switcher summary').click();
    await waitForStableVisuals(page);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target) }))).toEqual([]);
  });
}


test('fresh system theme follows OS without storage; explicit System choice is remembered', async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await chooseTheme(page, 'en', 'system');
  await expectThemePersisted(page, 'system');
  const choice = (await context.cookies()).find(cookie => cookie.name === 'stanev_consent');
  expect(JSON.parse(decodeURIComponent(choice!.value)).categories).not.toContain('analytics');
  await page.reload();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
