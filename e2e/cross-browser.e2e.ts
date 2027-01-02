import { expect, test } from '@playwright/test';
import { probe } from './media';
import { compress, download, el, fixture, pick, tool, waitReady, watch } from './helpers';

// Runs in Playwright's own Firefox and WebKit (`npm run test:cross`). They are the real engines,
// emulated on this computer, not the browsers people install: Playwright's WebKit for Windows has no
// WebCodecs, while the Linux build includes them. Exercise the actual MP4 export where available and the plain
// "can't compress" message otherwise. BROWSER-CHECKLIST.md covers real devices.

const NOT_VIDEO = "That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.";
const NO_SUPPORT = "This browser can't compress video yet. Try the latest Chrome, Edge, Safari or Firefox on a computer.";
const PAGES = ['/', '/discord-video-compressor/', '/compress-mp4/', '/compress-mov-to-mp4/', '/how-it-works/', '/about/', '/contact/', '/privacy/', '/terms/', '/es/', '/ja/', '/no-such-page'];

for (const path of PAGES) {
  test(`${path} loads cleanly and fits a phone and a desktop`, async ({ page }) => {
    const log = await watch(page);
    const broken: string[] = [];
    page.on('response', (r) => {
      if (r.status() >= 400 && r.request().resourceType() !== 'document') broken.push(`${r.status()} ${r.url()}`);
    });
    const missing = path === '/no-such-page';
    const response = await page.goto(path);
    expect(response?.status()).toBe(missing ? 404 : 200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const width of [320, 375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scroll, `${width} px`).toBeLessThanOrEqual(width);
    }
    expect(log.requests.some((url) => /\/_astro\/engine\./.test(url))).toBe(false);
    expect(broken).toEqual([]);
    expect(log.pageErrors).toEqual([]);
    // WebKit reports the missing page's own 404 in the console. Every file the page loads is checked above.
    const pageOwn404 = 'Failed to load resource: the server responded with a status of 404 (Not Found)';
    expect(log.consoleErrors.filter((text) => !(missing && text === pageOwn404))).toEqual([]);
    expect(log.failedRequests).toEqual([]);
    expect(log.external).toEqual([]);
  });
}

test('the theme button and the language menu work', async ({ page }) => {
  const log = await watch(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/how-it-works/');
  const button = page.getByRole('button', { name: 'Dark mode' });
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await button.click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);

  await page.locator('[data-lang-menu] summary').click();
  await page.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/how-it-works\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  expect(log.pageErrors).toEqual([]);
});

test('the tool compresses, or says plainly that this browser cannot', async ({ page, browserName }, testInfo) => {
  const log = await watch(page);
  await page.goto('/');
  const webCodecs = await page.evaluate(() => typeof VideoEncoder !== 'undefined' && typeof VideoDecoder !== 'undefined');
  testInfo.annotations.push({ type: 'WebCodecs', description: String(webCodecs) });
  // Recorded on purpose, so a change in either engine shows up here rather than going unnoticed.
  expect(webCodecs).toBe(browserName !== 'webkit' || process.platform !== 'win32');

  if (!webCodecs) {
    await expect(tool(page)).toHaveAttribute('data-state', 'error');
    await expect(el(page, 'errorMessage')).toHaveText(NO_SUPPORT);
    // Its buttons can't lead anywhere that blames the video instead.
    await page.getByRole('button', { name: 'Choose another video' }).click();
    await pick(page, fixture('no-audio.mp4'));
    await expect(el(page, 'errorMessage')).toHaveText(NO_SUPPORT);
    expect(log.pageErrors).toEqual([]);
    return;
  }

  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await pick(page, { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('words') });
  await expect(el(page, 'errorMessage')).toHaveText(NOT_VIDEO);
  await page.getByRole('button', { name: 'Choose another video' }).click();

  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await expect(el(page, 'fileMeta')).toContainText('0:03, 640×360');
  await compress(page);
  const out = await download(page, testInfo);
  expect(out.name).toBe('h264-aac-360p-compressed.mp4');
  const info = await probe(out.path);
  expect(info.container).toBe('MP4');
  expect(info.video).toMatchObject({ codec: 'avc', displayWidth: 640, displayHeight: 360 });
  // Firefox can't make AAC, so the clip's own AAC sound is copied: Opus wouldn't play on an iPhone.
  expect(info.audio?.codec).toBe('aac');
  testInfo.annotations.push({ type: 'output', description: `video ${info.video!.codec}, sound ${info.audio!.codec}, ${out.bytes} bytes; note: "${await el(page, 'doneNote').textContent()}"` });
  expect(log.pageErrors).toEqual([]);
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
});

test('MP4 suggestions and MOV checks work without sharing a video', async ({ page }) => {
  const log = await watch(page);
  await page.goto('/compress-mp4/');
  await page.locator('#mp4-limit').fill('25');
  await expect(page.locator('#mp4-result')).toHaveText('Aim for 22 MB.');
  if (await tool(page).getAttribute('data-state') === 'idle') {
    await page.locator('#mp4-apply').click();
    await expect(page.locator('#target-size')).toHaveValue('22');
  }
  await page.goto('/compress-mov-to-mp4/');
  await page.locator('#check-mov').click();
  await expect(page.locator('#mov-result p')).toHaveCount(3);
  await expect(page.locator('#mov-result')).toContainText('Read HEVC Main');
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
  expect(log.pageErrors).toEqual([]);
});
