import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Messages } from '../../src/messages';
import type { PageContent } from '../../src/content/types';
import type { Locale } from '../../src/content/routes';
import { consentCopy } from '../../src/components/consent/translations';

// Read the same source JSON without relying on Node's ESM JSON import attributes.
const dictionaries = Object.fromEntries(['bg', 'ru', 'en', 'fr'].map(locale => [locale, JSON.parse(readFileSync(new URL(`../../src/messages/${locale}.json`, import.meta.url), 'utf8'))])) as Record<Locale, Messages>;
const pageContent = Object.fromEntries(['bg', 'ru', 'en', 'fr'].map(locale => [locale, JSON.parse(readFileSync(new URL(`../../src/content/pages/${locale}.json`, import.meta.url), 'utf8'))])) as Record<Locale, PageContent[]>;
export function getMessages(locale: Locale): Messages { return dictionaries[locale]; }
export function getPage(locale: Locale, id: string): PageContent {
  const content = pageContent[locale].find(page => page.id === id);
  if (!content) throw new Error('Unknown test page');
  return content;
}


export async function expectThemePersisted(page: Page, theme: 'light' | 'dark' | 'system') {
  await expect.poll(async () => page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('stanev_theme') || 'null')?.theme ?? null; }
    catch { return null; }
  })).toBe(theme);
  const expiry = await page.evaluate(() => JSON.parse(localStorage.getItem('stanev_theme')!).expiresAt as number);
  expect(expiry).toBeGreaterThan(Date.now());
  expect(expiry).toBeLessThanOrEqual(Date.now() + 180 * 86_400_000 + 1000);
  const cookie = (await page.context().cookies()).find(item => item.name === 'stanev_consent');
  expect(cookie).toBeTruthy();
  const categories = JSON.parse(decodeURIComponent(cookie!.value)).categories as string[];
  expect(categories).toContain('necessary');
  expect(categories).toContain('preferences');
}

export async function chooseTheme(page: Page, locale: Locale, theme: 'light' | 'dark' | 'system') {
  const copy = consentCopy[locale];
  const text = getMessages(locale);
  const desktopTrigger = page.locator('header .header-theme').getByRole('button', { name: copy.theme, exact: true });
  const mobile = !await desktopTrigger.isVisible();
  if (mobile) await page.getByRole('button', { name: text.menu, exact: true }).click();
  const trigger = mobile ? page.getByRole('dialog', { name: text.menu }).getByRole('button', { name: copy.theme, exact: true }) : desktopTrigger;
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await expect(page.locator('.theme-choice-note:visible')).toHaveText(copy.themeChoiceNotice);
  await page.getByRole('menuitemradio', { name: copy[theme], exact: true }).click();
  if (mobile) await page.getByRole('dialog', { name: text.menu }).getByRole('button', { name: text.close, exact: true }).click();
  if (theme !== 'system') await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expectThemePersisted(page, theme);
}

/** Audit final visual contrast after real, finite entry/palette effects finish. */
export async function waitForStableVisuals(page: Page) {
  await page.waitForFunction(() => {
    if (document.documentElement.hasAttribute('data-theme-changing') || document.querySelector('[data-motion-state="playing"]')) return false;
    return Array.from(document.querySelectorAll('.locale-options, .appointment-dialog[open], .composer-preview')).every(element => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || element.closest('[hidden]')) return true;
      const transform = new DOMMatrix(style.transform);
      return Number(style.opacity) === 1 && Math.abs(transform.m41) < 0.001 && Math.abs(transform.m42) < 0.001;
    });
  }, undefined, { timeout: 2000 });
}
