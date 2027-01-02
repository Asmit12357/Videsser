import { devices, expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import { probe } from './media';
import { TRANSLATED_LANGS, TRANSLATED_PAGES, localePath } from '../src/i18n/languages';
import { compress, download, el, fixture, openTool, pick, waitReady, watch } from './helpers';

// Phones and tablets, emulated in the installed Chrome: the screen size, touch and the browser's name.
// There is no real device or Safari engine here, so this checks layout and touch, not iOS's own quirks.

/** A device's screen, without its browser engine: every test here runs in Chrome. */
const screen = (name: string) => {
  const { defaultBrowserType: _, ...rest } = devices[name];
  return rest;
};

const SCREENS: Record<string, ReturnType<typeof screen> | null> = {
  'Pixel 7': null, // the project's own device
  'Galaxy S24': screen('Galaxy S24'),
  'iPhone SE': screen('iPhone SE'),
  'iPhone 15 Pro Max': screen('iPhone 15 Pro Max'),
  'iPhone 15, sideways': screen('iPhone 15 landscape'),
  'iPad (gen 7)': screen('iPad (gen 7)'),
};

/** Apple asks for 44 pt and Android for 48 dp; 44 CSS pixels is the smaller of the two. */
const TAP = 44;

/**
 * A phone zooms out to fit a page that is too wide, which widens innerWidth along with it. The page's
 * own width (clientWidth) stays at the screen's, so that is what the content must fit.
 */
async function expectNoSidewaysScroll(page: Page) {
  const { scroll, viewport } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
  expect(scroll).toBeLessThanOrEqual(viewport);
}

async function expectTappable(control: Locator, label: string) {
  await control.scrollIntoViewIfNeeded();
  const box = await control.boundingBox();
  expect(box, label).not.toBeNull();
  expect(box!.height, `${label} height`).toBeGreaterThanOrEqual(TAP);
  expect(box!.width, `${label} width`).toBeGreaterThanOrEqual(TAP);
  expect(box!.x, `${label} left edge`).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width, `${label} right edge`).toBeLessThanOrEqual(control.page().viewportSize()!.width);
}

async function compressOnThisScreen(page: Page, testInfo: TestInfo) {
  const log = await watch(page);
  await openTool(page);

  // A phone can't drop files, so a touch screen is told to tap instead.
  await expect(page.getByText('Choose a video', { exact: true })).toBeVisible();
  await expect(page.getByText('Drop a video here', { exact: true })).toBeHidden();
  // The language menu's own links are hidden until it opens, so only what is on screen counts.
  for (const control of await page.locator('header a:visible, header button, header summary, footer a').all()) {
    await expectTappable(control, `"${(await control.textContent())?.trim() || (await control.getAttribute('aria-label'))}"`);
  }
  await expectTappable(page.locator('section[aria-labelledby="faq-title"] summary').first(), 'the first question');

  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await expectNoSidewaysScroll(page);
  await page.getByText('More options', { exact: true }).click();
  await expectTappable(page.getByText('More options', { exact: true }), 'More options');
  for (const name of ['H.264', 'Set the quality myself', 'Remove the sound']) {
    await expectTappable(page.locator('label', { hasText: name }), name);
  }

  await compress(page);
  await expectNoSidewaysScroll(page);
  // Every result action is on screen and big enough to tap.
  for (const name of [/^Download/, /Change settings/, /Compress another/]) {
    const control = page.getByRole(name.source.startsWith('^') ? 'link' : 'button', { name });
    await control.scrollIntoViewIfNeeded();
    const box = await control.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(40);
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  // The preview leaves room on a short, sideways screen.
  const preview = await el(page, 'preview').boundingBox();
  expect(preview!.height).toBeLessThanOrEqual(page.viewportSize()!.height * 0.7 + 1);

  const out = await download(page, testInfo);
  const info = await probe(out.path);
  expect(info.video).toMatchObject({ codec: 'avc', displayWidth: 640, displayHeight: 360 });
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
}

for (const [name, device] of Object.entries(SCREENS)) {
  test.describe(name, () => {
    if (device) test.use(device);

    const translated = TRANSLATED_LANGS.flatMap((lang) => [...TRANSLATED_PAGES.map((page) => localePath(lang, page)), `/${lang}/404.html`]);
    for (const path of ['/', '/discord-video-compressor/', '/compress-mp4/', '/compress-mov-to-mp4/', '/how-it-works/', '/about/', '/contact/', '/privacy/', '/terms/', '/no-such-page', '/500.html', ...translated]) {
      test(`${path} fits the screen`, async ({ page }) => {
        await page.goto(path);
        await expectNoSidewaysScroll(page);
      });
    }

    test('can pick, compress and download', async ({ page }, testInfo) => {
      await compressOnThisScreen(page, testInfo);
    });
  });
}
