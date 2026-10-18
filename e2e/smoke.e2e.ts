import { expect, test } from '@playwright/test';
import { CONTACT_EMAIL } from '../src/lib/site';
import { watch } from './helpers';

const SITE = 'https://ezvideocompressor.com';
const PAGES = ['/', '/how-it-works/', '/about/', '/contact/', '/privacy/', '/terms/'];

for (const path of PAGES) {
  test(`${path} loads cleanly with its metadata intact`, async ({ page, request }) => {
    const log = await watch(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');

    // Metadata the site already has must stay whole: title, description, canonical, social tags.
    await expect(page).toHaveTitle(/\S/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length).toBeGreaterThan(50);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', SITE + path);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    for (const script of await page.locator('script[type="application/ld+json"]').allTextContents()) {
      expect(() => JSON.parse(script)).not.toThrow();
    }

    // One h1, and no heading skips a level.
    const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.forEach((level, i) => i > 0 && expect(level).toBeLessThanOrEqual(levels[i - 1] + 1));

    // Every internal link leads to a real page.
    const links = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
    for (const href of links.filter((h) => !h.startsWith('/#'))) {
      expect((await request.get(href)).status(), href).toBe(200);
    }

    // The contact address is the only one the site ever gives, so mail always reaches the same inbox.
    const emails = (await page.content()).match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? [];
    for (const email of emails) expect(email).toBe(CONTACT_EMAIL);
    for (const href of await page.locator('a[href^="mailto:"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
      expect(href).toBe(`mailto:${CONTACT_EMAIL}`);
    }

    expect(log.consoleErrors).toEqual([]);
    expect(log.pageErrors).toEqual([]);
    expect(log.failedRequests).toEqual([]);
    expect(log.external).toEqual([]);
  });
}

test('a missing page answers 404 with the site\'s own page', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page doesn't exist.");
  await expect(page.getByRole('link', { name: 'Compress a video' })).toHaveAttribute('href', '/');
});

test('robots.txt and the sitemap point at the real site', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);
  const index = await (await request.get('/sitemap-index.xml')).text();
  const sitemap = await (await request.get(new URL(index.match(/<loc>([^<]+)<\/loc>/)![1]).pathname)).text();
  for (const path of PAGES) expect(sitemap).toContain(`<loc>${SITE}${path}</loc>`);
});

test('the page is light: the video library waits until the page is idle', async ({ page }, testInfo) => {
  const scripts: { url: string; bytes: number }[] = [];
  page.on('response', async (response) => {
    if (response.request().resourceType() === 'script') {
      scripts.push({ url: response.url(), bytes: (await response.body().catch(() => Buffer.alloc(0))).length });
    }
  });
  await page.goto('/', { waitUntil: 'load' });
  const atLoad = scripts.filter((s) => !/\/engine\./.test(s.url)).reduce((sum, s) => sum + s.bytes, 0);
  await page.waitForLoadState('networkidle');
  const engine = scripts.filter((s) => /\/engine\./.test(s.url));
  testInfo.annotations.push({ type: 'measured', description: `page JS ${(atLoad / 1024).toFixed(1)} KB; video library ${(engine[0]?.bytes ?? 0) / 1024 | 0} KB, loaded once when idle` });
  // The page's own script stays small. The video library (~550 kB) is a separate, later download.
  expect(atLoad).toBeLessThan(60 * 1024);
  expect(engine).toHaveLength(1);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the words on the page are still there', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free online video compressor Make big videos small.');
    await expect(page.getByText('What is a video compressor?')).toBeVisible();
    await page.goto('/how-it-works/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
