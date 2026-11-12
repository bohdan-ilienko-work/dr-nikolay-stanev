import { test, expect } from '@playwright/test';
import { locales } from '../../src/content/routes';
import { clinic } from '../../src/content/clinic';

for (const locale of locales) {
  test(`clinic map is local, accessible and opens fixed directions without requesting location ${locale}`, async ({ page, context, baseURL }) => {
    const foreign: string[] = [];
    context.on('request', request => {
      const url = new URL(request.url());
      if (['http:', 'https:'].includes(url.protocol) && url.origin !== new URL(baseURL!).origin) foreign.push(url.origin);
    });
    await context.addInitScript(() => {
      (window as Window & { __mapGeoCalls?: number }).__mapGeoCalls = 0;
      Object.defineProperty(navigator, 'geolocation', { configurable: true, value: {
        getCurrentPosition() { (window as unknown as { __mapGeoCalls: number }).__mapGeoCalls += 1; },
        watchPosition() { (window as unknown as { __mapGeoCalls: number }).__mapGeoCalls += 1; return 1; },
        clearWatch() {},
      } });
    });
    await page.goto(`/${locale}/contact`);
    const map = page.locator('main .clinic-map').first();
    await expect(map).toBeVisible();
    await expect(map.locator('img')).toHaveAttribute('alt', /Dentiko/);
    await expect(map.locator('figcaption a')).toHaveText('© OpenStreetMap contributors');
    await expect(map.locator('figcaption a')).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
    const url = new URL((await map.locator('a.clinic-map-frame').getAttribute('href'))!);
    expect(url.origin).toBe('https://www.google.com');
    expect(url.pathname).toBe('/maps/dir/');
    expect(url.searchParams.get('api')).toBe('1');
    expect(url.searchParams.get('destination')).toBe(`${clinic.geo.value!.latitude},${clinic.geo.value!.longitude}`);
    expect(url.searchParams.get('destination_place_id')).toBe(clinic.placeId.value);
    expect(url.searchParams.has('origin')).toBe(false);
    expect(url.searchParams.has('travelmode')).toBe(false);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await map.scrollIntoViewIfNeeded();
      await map.locator('img').evaluate(async image => { await (image as HTMLImageElement).decode(); });
      const image = await map.locator('img').evaluate(element => ({ source: (element as HTMLImageElement).currentSrc, width: (element as HTMLImageElement).naturalWidth, alt: (element as HTMLImageElement).alt }));
      const expected = `/images/maps/dentiko-neighbourhood-${locale === 'bg' || locale === 'ru' ? 'bg' : 'latin'}${width < 768 ? '-mobile' : ''}.svg`;
      expect(new URL(image.source).origin).toBe(new URL(baseURL!).origin);
      expect(new URL(image.source).pathname).toBe(expected);
      expect(image.width).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    expect(await page.evaluate(() => (window as unknown as { __mapGeoCalls: number }).__mapGeoCalls)).toBe(0);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(foreign).toEqual([]);
  });
}

test('favicon and touch icon are real local image resources linked by the document', async ({ request, page }) => {
  await page.goto('/en');
  const icon = page.locator('head link[rel="icon"]').first();
  await expect(icon).toHaveAttribute('href', /\/icon\.png/);
  await expect(page.locator('head link[rel="apple-touch-icon"]').first()).toHaveAttribute('href', /\/apple-icon\.png/);
  for (const [path, size] of [['/icon.png', 64], ['/apple-icon.png', 180]] as const) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
    const image = await response.body();
    expect(image.readUInt32BE(16)).toBe(size);
    expect(image.readUInt32BE(20)).toBe(size);
  }
  const favicon = await request.get('/favicon.ico');
  expect(favicon.status()).toBe(200);
  expect(favicon.headers()['content-type']).toContain('image/');
  const bytes = await favicon.body();
  expect([...bytes.subarray(0, 4)]).toEqual([0, 0, 1, 0]);
  expect(bytes.readUInt16LE(4)).toBeGreaterThanOrEqual(1);
});
