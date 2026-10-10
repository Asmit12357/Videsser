import { expect, test, type Page } from '@playwright/test';
import { probe } from './media';
import { compress, download, fixture, openTool, pick, waitReady, watch } from './helpers';

// Runs as a phone (Pixel 7 emulation in Chrome). There is no real device here, so this is emulation only.

async function expectNoSidewaysScroll(page: Page) {
  const { scroll, viewport } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: innerWidth }));
  expect(scroll).toBeLessThanOrEqual(viewport);
}

for (const path of ['/', '/how-it-works/', '/privacy/', '/no-such-page']) {
  test(`${path} fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expectNoSidewaysScroll(page);
  });
}

async function compressOnThisScreen(page: Page, testInfo: import('@playwright/test').TestInfo) {
  const log = await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await expectNoSidewaysScroll(page);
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
  const out = await download(page, testInfo);
  const info = await probe(out.path);
  expect(info.video).toMatchObject({ codec: 'avc', displayWidth: 640, displayHeight: 360 });
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
}

test('a phone can pick, compress and download', async ({ page }, testInfo) => {
  await compressOnThisScreen(page, testInfo);
});

test.describe('tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 } });
  test('a tablet can pick, compress and download', async ({ page }, testInfo) => {
    await compressOnThisScreen(page, testInfo);
  });
});
