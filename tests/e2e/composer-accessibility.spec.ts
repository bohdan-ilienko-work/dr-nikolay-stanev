import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { chooseTheme, waitForStableVisuals } from './helpers';

for (const theme of ['light', 'dark'] as const) {
  test(`appointment composer blank and draft preview pass axe in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/en');
    await chooseTheme(page, 'en', theme);
    await page.locator('header.site-header a.header-appointment:visible').click();
    const dialog = page.locator('.appointment-dialog');
    await expect(dialog.locator('input[name="name"]')).toBeFocused();
    await waitForStableVisuals(page);
    const blank = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(blank.violations.map(issue => ({ id: issue.id, impact: issue.impact, nodes: issue.nodes.map(node => node.target) }))).toEqual([]);
    await dialog.locator('input[name="name"]').fill('Browser fixture');
    await dialog.locator('select[name="contactMethod"]').selectOption('email');
    await dialog.locator('input[name="email"]').fill('fixture@example.test');
    await dialog.locator('textarea[name="reason"]').fill('A short organisational question.');
    await dialog.locator('input[name="privacyAcknowledged"]').check();
    await dialog.getByRole('button', { name: 'Prepare message', exact: true }).click();
    await expect(dialog.locator('.composer-preview')).toBeVisible();
    await waitForStableVisuals(page);
    const preview = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(preview.violations.map(issue => ({ id: issue.id, impact: issue.impact, nodes: issue.nodes.map(node => node.target) }))).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });
}
