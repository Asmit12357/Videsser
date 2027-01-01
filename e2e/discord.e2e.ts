import { expect, test, type Page } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { probe } from './media';
import { compress, download, el, expectHonestResult, fixture, openTool, pick, tool, waitReady, watch } from './helpers';

const PAGE = '/discord-video-compressor/';

async function openDiscordTool(page: Page) {
  await page.goto(PAGE);
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
}

const limit = (page: Page, name: string) => page.getByRole('radio', { name: new RegExp(`^${name}`) });

test('the Discord page has its exact title and links to the general compressor', async ({ page }) => {
  await page.goto(PAGE);
  expect(await page.title()).toBe('Discord Video Compressor for 20 MB & 50 MB | EZ Video Compressor');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Discord video compressor Fit your upload limit.');
  await expect(page.getByRole('link', { name: 'Open the video compressor' })).toHaveAttribute('href', '/');
  await expect(page.locator('main').getByRole('link', { name: 'video compressor', exact: true })).toHaveAttribute('href', '/');
});

test('the Discord quick picks fill in a size just under each limit', async ({ page }) => {
  const log = await watch(page);
  await openDiscordTool(page);
  await pick(page, fixture('1080p.mp4'));
  await waitReady(page);

  // It opens on "Hit a file size", aimed under the free limit.
  await expect(page.getByRole('radio', { name: 'Hit a file size' })).toBeChecked();
  await expect(limit(page, 'Free account')).toBeChecked();
  await expect(page.getByLabel('Aim for about')).toHaveValue('18');
  // The test clip is tiny, so the page says plainly that no compressing is needed to fit.
  await expect(el(page, 'targetHint')).toContainText("That's not smaller than the original");

  await page.locator('label.tile', { hasText: 'Nitro Basic' }).click();
  await expect(page.getByLabel('Aim for about')).toHaveValue('45');
  await expect(page.getByLabel('Unit')).toHaveValue('MB');

  // Typing a size picks the matching tile, or "Another size".
  await page.getByLabel('Aim for about').fill('18');
  await expect(limit(page, 'Free account')).toBeChecked();
  await page.getByLabel('Aim for about').fill('30');
  await expect(limit(page, 'Another size')).toBeChecked();

  // "Another size" keeps what was typed and moves to the size box.
  await page.locator('label.tile', { hasText: 'Nitro Basic' }).click();
  await page.locator('label.tile', { hasText: 'Another size' }).click();
  await expect(page.getByLabel('Aim for about')).toBeFocused();
  await expect(page.getByLabel('Aim for about')).toHaveValue('45');

  // The quality presets are still there.
  await page.getByText('Pick a quality', { exact: true }).click();
  await expect(page.locator('label.tile', { hasText: 'Balanced' })).toBeVisible();
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
});

test('compresses for Discord and downloads an MP4 near the size asked for', async ({ page }, testInfo) => {
  const log = await watch(page);
  await openDiscordTool(page);
  const source = fixture('1080p.mp4');
  await pick(page, source);
  await waitReady(page);
  await page.locator('label.tile', { hasText: 'Another size' }).click();
  await page.getByLabel('Aim for about').fill('0.35');

  await compress(page);
  const out = await download(page, testInfo);
  expect(out.name).toBe('1080p-compressed.mp4');
  await expectHonestResult(page, (await stat(source)).size, out.bytes);
  // The same one-pass bound as the size test on the home page (see journey.e2e.ts).
  expect(out.bytes).toBeLessThanOrEqual(0.35 * 1024 * 1024 * 1.1);
  const info = await probe(out.path);
  expect(info.container).toBe('MP4');
  expect(info.video?.codec).toBe('avc');
  expect(log.external).toEqual([]);
  expect(log.sent).toEqual([]);
  expect(log.pageErrors).toEqual([]);
});

test('the home page links to the Discord page', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('main').getByRole('link', { name: 'Discord video compressor', exact: true });
  await expect(link).toHaveAttribute('href', PAGE);
  // The words around the link keep their spaces.
  await expect(link.locator('xpath=..')).toHaveText('Sending to Discord? Our Discord video compressor has one-click sizes for free and Nitro Basic accounts.');
  await link.click();
  await expect(page).toHaveTitle('Discord Video Compressor for 20 MB & 50 MB | EZ Video Compressor');
  // The resolution menu is gone, so the FAQ no longer tells people to pick one.
  await page.goto('/');
  await expect(page.getByText(/720p|480p/)).toHaveCount(0);
});

test('the home page compressor has no Discord quick picks and still opens on a quality', async ({ page }) => {
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await expect(page.getByRole('radio', { name: 'Pick a quality' })).toBeChecked();
  await expect(page.locator('input[name="limit"]')).toHaveCount(0);
  await page.getByText('Hit a file size', { exact: true }).click();
  await expect(page.getByLabel('Aim for about')).toHaveValue('25');
});

test('the Discord duration guide compares both target sizes on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(PAGE);
  await page.locator('a[href="#discord-duration"]').click();
  const guide = page.locator('#discord-duration');
  await expect(guide).toBeInViewport();
  const rows = guide.locator('tbody tr');
  await expect(rows).toHaveCount(5);
  for (const [i, seconds] of [30, 60, 120, 300, 600].entries()) {
    const rates = [18, 45].map(mb => Math.floor((mb * 1024 ** 2 * 8 * 0.92) / seconds / 1000 - 96));
    await expect(rows.nth(i).locator('td')).toHaveText(rates.map(rate => rate.toLocaleString('en-US') + ' kbps'));
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await guide.getByRole('link', { name: '10 MB video compressor' }).click();
  await expect(page).toHaveURL(/\/compress-video-to-10mb\/$/);
});
