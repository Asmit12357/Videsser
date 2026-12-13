import { expect, test, type Page } from '@playwright/test';
import { TRANSLATED_LANGS, TRANSLATED_PAGES, localePath } from '../src/i18n/languages';
import { CONTACT_EMAIL } from '../src/lib/site';
import { fixture, pick, waitReady, watch } from './helpers';

const SITE = 'https://ezvideocompressor.com';
const ENGLISH = [...TRANSLATED_PAGES, '/privacy/', '/terms/', '/compress-mp4/', '/compress-video-to-10mb/', '/compress-video-to-25mb/'];
// Plus every translated page in every other language.
const PAGES = [...ENGLISH, ...TRANSLATED_LANGS.flatMap((lang) => TRANSLATED_PAGES.map((page) => localePath(lang, page)))];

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

    // Every internal link leads to a real page, at its own address: Cloudflare Pages answers "/about"
    // with a redirect to "/about/", which costs every click and every crawl an extra trip.
    const links = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
    for (const href of links.filter((h) => !h.startsWith('/#'))) {
      expect((await request.get(href)).status(), href).toBe(200);
      expect(href.split('#')[0], 'a page address ends in a slash, a file in its extension').toMatch(/(\/|\.\w+)$/);
    }

    // Words next to a link keep their space: Astro drops a line break between a word and a tag, so
    // "our\n<a>privacy policy</a>" would read "ourprivacy policy". Japanese and Korean don't space words.
    if (!/^\/(ja|ko)\//.test(path)) {
      const glued = await page.locator('body').evaluate((body) =>
        [...body.querySelectorAll('a, strong, em, b, i, code')].flatMap((node) => {
          const word = /[\p{L}\p{N}]$/u;
          const before = node.previousSibling?.nodeType === Node.TEXT_NODE ? node.previousSibling.textContent! : '';
          const after = node.nextSibling?.nodeType === Node.TEXT_NODE ? node.nextSibling.textContent! : '';
          const text = node.textContent!.trim();
          return [
            ...(word.test(before) ? [`${before.slice(-15)}|${text}`] : []),
            ...(/^[\p{L}\p{N}]/u.test(after) ? [`${text}|${after.slice(0, 15)}`] : []),
          ];
        }),
      );
      expect(glued, 'words glued to a link').toEqual([]);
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

// Error pages stay out of search results and don't claim an address of their own.
async function expectErrorPage(page: Page) {
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
}

test('a missing page answers 404 with the site\'s own page', async ({ page }) => {
  const log = await watch(page);
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page doesn't exist.");
  await expect(page.getByRole('link', { name: 'Compress a video' })).toHaveAttribute('href', '/');
  await expectErrorPage(page);
  expect(log.pageErrors).toEqual([]);
  expect(log.external).toEqual([]);
});

test('the error page for Cloudflare offers a retry and a way home', async ({ page }) => {
  const log = await watch(page);
  await page.goto('/500.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Something went wrong.');
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
  await expect(page.locator('main').getByRole('link', { name: 'contact us' })).toHaveAttribute('href', '/contact/');
  await expectErrorPage(page);

  // "Try again" reloads the address that failed, wherever the page is shown. Cloudflare Pages
  // serves this page at "/500", without ".html", so compare with the address it really has.
  await page.goto('/500.html?from=test');
  const failed = page.url();
  expect(failed).toMatch(/\?from=test$/);
  await page.getByRole('link', { name: 'Try again' }).click();
  await expect(page).toHaveURL(failed);
  expect(log.pageErrors).toEqual([]);
  expect(log.external).toEqual([]);
});

test('robots.txt and the sitemap point at the real site', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);

  // One sitemap that lists every page, and nothing else: no error pages.
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  const sitemap = await response.text();
  expect(sitemap).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9" xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml">/);
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(listed.sort()).toEqual(PAGES.map((path) => SITE + path).sort());
});

test('the EZ mark sits beside the site name and is the favicon', async ({ page, request }) => {
  await page.goto('/how-it-works/');
  // The mark is decoration: the link is still read out as the site name.
  const home = page.locator('header').getByRole('link', { name: 'EZ Video Compressor', exact: true });
  await expect(home.locator('svg[aria-hidden="true"] rect')).toHaveAttribute('fill', '#2338ff');
  // On the cobalt band it turns white so it doesn't vanish.
  await page.goto('/');
  await expect(home.locator('svg rect')).toHaveAttribute('fill', '#ffffff');
  await expect(page.locator('body > div').first()).toHaveCSS('background-color', 'rgb(35, 56, 255)');
  // In dark mode the band is navy, so the mark goes back to cobalt.
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body > div').first()).toHaveCSS('background-color', 'rgb(11, 16, 48)');
  await expect(home.locator('svg rect')).toHaveCSS('fill', 'rgb(35, 56, 255)');
  await expect(home.locator('svg path').first()).toHaveCSS('fill', 'rgb(255, 255, 255)');
  await page.emulateMedia({ colorScheme: 'light' });

  expect(await (await request.get('/favicon.svg')).text()).toContain('fill="#2338ff"');
  const ico = await request.get('/favicon.ico');
  expect(ico.status()).toBe(200);
  expect((await ico.body()).subarray(1, 4).toString()).toBe('PNG');
});

test('the page is light: the video library waits until a file is chosen', async ({ page }, testInfo) => {
  const scripts: { url: string; bytes: number }[] = [];
  page.on('response', async (response) => {
    if (response.request().resourceType() === 'script') {
      scripts.push({ url: response.url(), bytes: (await response.body().catch(() => Buffer.alloc(0))).length });
    }
  });
  await page.goto('/', { waitUntil: 'load' });
  const atLoad = scripts.filter((s) => !/\/engine\./.test(s.url)).reduce((sum, s) => sum + s.bytes, 0);
  await page.waitForLoadState('networkidle');
  expect(scripts.filter((s) => /\/engine\./.test(s.url))).toHaveLength(0);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  const engine = scripts.filter((s) => /\/engine\./.test(s.url));
  testInfo.annotations.push({ type: 'measured', description: `page JS ${(atLoad / 1024).toFixed(1)} KB; video library ${(engine[0]?.bytes ?? 0) / 1024 | 0} KB, loaded once after file selection` });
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
