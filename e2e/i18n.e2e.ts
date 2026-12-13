import { expect, test, type Page } from '@playwright/test';
import { dict } from '../src/i18n';
import { HREFLANG, HTML_LANG, LANGS, LANGUAGE_NAMES, OG_LOCALE, TRANSLATED_LANGS, TRANSLATED_PAGES, localePath, type Lang } from '../src/i18n/languages';
import { probe } from './media';
import { download, el, fixture, pick, tool, watch } from './helpers';

const SITE = 'https://ezvideocompressor.com';
const TITLE_KEY = { '/': 'home', '/how-it-works/': 'howItWorks', '/about/': 'about', '/contact/': 'contact' } as const;

/** Every language's copy of a page, as its hreflang links should list them. */
const expectedAlternates = (page: string) => [
  ...LANGS.map((code) => [HREFLANG[code], SITE + localePath(code, page)]),
  ['x-default', SITE + page],
];

const alternatesIn = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]);

for (const lang of LANGS) {
  for (const page of TRANSLATED_PAGES) {
    const path = localePath(lang, page);
    test(`${path} is in ${lang} and links every language's copy`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<html lang="${HTML_LANG[lang]}">`);
      const key = TITLE_KEY[page as keyof typeof TITLE_KEY];
      if (key) expect(html).toContain(`<title>${dict(lang)[key].title}</title>`);
      else expect(html).toMatch(/<title>[^<]+<\/title>/);
      expect(html).toContain(`<link rel="canonical" href="${SITE + path}">`);
      expect(html).toContain(`<meta property="og:locale" content="${OG_LOCALE[lang]}">`);
      // The same set on every copy, so each language points back at the others.
      expect(alternatesIn(html)).toEqual(expectedAlternates(page));
    });
  }
}

test('English-only pages and error pages have no language copies', async ({ request }) => {
  for (const path of ['/privacy/', '/terms/', '/compress-mp4/', '/compress-video-to-10mb/', '/compress-video-to-25mb/', '/404.html', '/es/404.html']) {
    expect(alternatesIn(await (await request.get(path)).text()), path).toEqual([]);
  }
});

test('each language has its own 404 page, kept out of search', async ({ page }) => {
  for (const lang of TRANSLATED_LANGS) {
    await page.goto(`/${lang}/404.html`);
    await expect(page.locator('html')).toHaveAttribute('lang', HTML_LANG[lang]);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(dict(lang).notFound.h1);
    await expect(page.locator('main').getByRole('link', { name: dict(lang).notFound.cta })).toHaveAttribute('href', `/${lang}/`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }
});

async function openMenu(page: Page, lang: Lang) {
  const t = dict(lang).layout;
  const summary = page.locator('[data-lang-menu] summary');
  await expect(summary).toHaveAttribute('aria-label', `${t.language}: ${LANGUAGE_NAMES[lang]}`);
  await summary.click();
  const menu = page.locator('[data-lang-menu] ul');
  await expect(menu).toBeVisible();
  return menu;
}

test('the language menu switches to the same page in another language', async ({ page }) => {
  const log = await watch(page);
  await page.goto('/de/about/');
  const menu = await openMenu(page, 'de');
  await expect(menu.getByRole('link')).toHaveCount(LANGS.length);
  await expect(menu.getByRole('link', { name: 'Deutsch' })).toHaveAttribute('aria-current', 'true');
  await expect(menu.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/about/');

  // Escape closes it, clicking elsewhere closes it.
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await openMenu(page, 'de');
  await page.locator('main h1').click();
  await expect(menu).toBeHidden();

  await openMenu(page, 'de');
  await menu.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es\/about\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(dict('es').about.h1);
  expect(log.pageErrors).toEqual([]);
});

test('on an English-only page the menu offers each language’s home page', async ({ page }) => {
  await page.goto('/privacy/');
  const menu = await openMenu(page, 'en');
  await expect(menu.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/privacy/');
  await expect(menu.getByRole('link', { name: '日本語' })).toHaveAttribute('href', '/ja/');
});

test('translated pages link to their own language, and to the English-only pages', async ({ page }) => {
  await page.goto('/it/');
  await expect(page.locator('header a').first()).toHaveAttribute('href', '/it/');
  await expect(page.getByRole('navigation', { name: dict('it').layout.mainNav }).getByRole('link', { name: dict('it').layout.howItWorks })).toHaveAttribute('href', '/it/how-it-works/');
  const footer = page.getByRole('navigation', { name: dict('it').layout.footerNav });
  await expect(footer.getByRole('link', { name: dict('it').layout.footerContact })).toHaveAttribute('href', '/it/contact/');
  await expect(footer.getByRole('link', { name: dict('it').layout.footerPrivacy })).toHaveAttribute('href', '/privacy/');
});

test('every language’s headline is squeezed on load, Japanese and Korean by pulling the letters together', async ({ page }) => {
  // How much room the headline's first letter takes at a moment of the animation.
  const firstLetterAt = (ms: number) =>
    page.locator('.squeeze-in').evaluate((headline, ms) => {
      const animation = headline.getAnimations()[0];
      animation.pause();
      animation.currentTime = ms;
      const range = document.createRange();
      range.setStart(headline.firstChild!, 0);
      range.setEnd(headline.firstChild!, 1);
      return range.getBoundingClientRect().width;
    }, ms);

  for (const lang of LANGS) {
    await page.goto(localePath(lang, '/'));
    await page.evaluate(() => document.fonts.ready);
    // From the end of the 0.15 s pause to after the 1.1 s squeeze: about 78% of the starting width.
    const squeezed = (await firstLetterAt(1300)) / (await firstLetterAt(150));
    expect(squeezed, lang).toBeGreaterThan(0.7);
    expect(squeezed, lang).toBeLessThan(0.85);
  }

  // Without motion, Japanese starts at its final spacing, as English starts at its final width.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ja/');
  const headline = page.locator('.squeeze-in');
  expect(await headline.evaluate((h) => h.getAnimations().length)).toBe(0);
  const fontSize = parseFloat(await headline.evaluate((h) => getComputedStyle(h).fontSize));
  await expect(headline).toHaveCSS('letter-spacing', `${+(fontSize * -0.02).toFixed(4)}px`);
});

test('the compressor works in Japanese, with its messages in Japanese', async ({ page }, testInfo) => {
  const log = await watch(page);
  const t = dict('ja');
  await page.goto('/ja/');
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await expect(page.getByText(t.tool.dropHere, { exact: true })).toBeVisible();

  await pick(page, fixture('h264-aac-360p.mp4'));
  await expect(page.getByRole('button', { name: t.tool.compress })).toBeEnabled({ timeout: 30_000 });

  // A message written by the tool while it runs, not just the page's own text.
  await page.getByText(t.tool.hitSize, { exact: true }).click();
  await page.getByLabel(t.tool.aimFor).fill('999');
  await expect(el(page, 'targetHint')).toContainText('元のファイル');
  await page.getByText(t.tool.pickQuality, { exact: true }).click();

  await page.getByRole('button', { name: t.tool.compress }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  await expect(page.getByRole('link', { name: t.messages.download })).toBeVisible();
  await expect(el(page, 'savedLine')).toContainText('になりました');

  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: t.messages.download }).click()]);
  expect(file.suggestedFilename()).toBe('h264-aac-360p-compressed.mp4');
  const out = testInfo.outputPath(file.suggestedFilename());
  await file.saveAs(out);
  expect((await probe(out)).video?.codec).toBe('avc');
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
  expect(log.external).toEqual([]);
});

test('French sizes use a decimal comma and French units', async ({ page }) => {
  await page.goto('/fr/');
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await pick(page, fixture('h264-aac-360p.mp4'));
  await expect(page.getByRole('button', { name: dict('fr').tool.compress })).toBeEnabled({ timeout: 30_000 });
  await expect(el(page, 'fileMeta')).toHaveText(/^\d+,\d (Ko|Mo), /);
  await page.getByText(dict('fr').tool.hitSize, { exact: true }).click();
  await expect(page.getByLabel(dict('fr').tool.unit).locator('option')).toHaveText(['Mo', 'Go']);
  await expect(page.getByLabel(dict('fr').tool.unit)).toHaveValue('MB');
});

test('the English compressor is unchanged', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.locator('script[data-messages]')).toHaveCount(0);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await expect(page.getByRole('button', { name: 'Compress video' })).toBeEnabled({ timeout: 30_000 });
  await expect(el(page, 'fileMeta')).toHaveText(/^\d+\.\d (KB|MB), /);
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  expect((await download(page, testInfo)).name).toBe('h264-aac-360p-compressed.mp4');
});
