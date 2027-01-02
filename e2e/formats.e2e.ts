import { expect, test } from '@playwright/test';
import { compress, fixture, pick, waitReady, watch } from './helpers';

test('MP4 recommendations match all five guides and accept other limits', async ({ page }) => {
  const log = await watch(page);
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/compress-mp4/');
  await page.getByRole('link', { name: 'Find a target for my upload limit' }).click();
  const limit = page.locator('#mp4-limit');
  const apply = page.locator('#mp4-apply');
  const result = page.locator('#mp4-result');
  const links = page.locator('#mp4-targets a');
  await expect(links).toHaveCount(5);
  for (const [cap, aim] of [[5, 4.5], [8, 7], [10, 9.5], [25, 22], [50, 45], [12.5, 11.2]]) {
    await limit.fill(String(cap));
    await expect(result).toHaveText('Aim for ' + aim + ' MB.');
    expect(aim * 1024 ** 2).toBeLessThan(cap * 1_000_000);
    if (Number.isInteger(cap)) {
      const link = links.filter({ hasText: 'Under ' + cap + ' MB' });
      await expect(link).toHaveAttribute('href', '/compress-video-to-' + cap + 'mb/');
      await expect(page.locator('#mp4-targets tr').filter({ hasText: 'Under ' + cap + ' MB' })).toContainText(aim + ' MB');
    }
  }
  for (const invalid of ['', '-1', '0.9', '1e30']) {
    await limit.fill(invalid);
    await expect(apply).toBeDisabled();
    await expect(limit).toHaveAttribute('aria-invalid', 'true');
  }
  await limit.fill('1');
  await limit.press('Tab');
  await expect(apply).toBeFocused();
  await apply.press('Enter');
  await expect(page.locator('#tool input[type=file]')).toBeFocused();
  await pick(page, fixture('1080p.mp4'));
  await waitReady(page);
  await expect(page.locator('[name=mode]:checked')).toHaveValue('target');
  await expect(page.locator('#target-size')).toHaveValue('0.9');
  await page.locator('#target-unit').selectOption('GB');
  await limit.fill('1.2');
  await apply.click();
  await expect(page.locator('#target-unit')).toHaveValue('MB');
  await expect(page.locator('#target-size')).toHaveValue('1');
  await expect(page.locator('#target-size')).toBeFocused();
  await compress(page);
  await limit.fill('25');
  await apply.click();
  await expect(result).toContainText('Return to the video settings');
  await expect(page.locator('#target-size')).toHaveValue('1');
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
  expect(log.pageErrors).toEqual([]);
});

test('MOV support check handles unsupported and unavailable codecs without reading a file', async ({ page }) => {
  const log = await watch(page);
  await page.goto('/compress-mov-to-mp4/');
  await page.evaluate(() => {
    VideoDecoder.isConfigSupported = async config => ({ config, supported: config.codec.startsWith('avc') });
    VideoEncoder.isConfigSupported = async () => { throw new Error('Probe unavailable'); };
  });
  await page.locator('#check-mov').click();
  await expect(page.locator('#mov-result p')).toHaveText([
    'Read H.264 · Supported', 'Read HEVC Main · Unsupported', 'Write H.264 · Check unavailable',
  ]);
  await expect(page.locator('#tool')).toHaveAttribute('data-state', 'idle');
  expect(log.requests.some(url => url.includes('/_astro/engine.'))).toBe(false);
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
  expect(log.pageErrors).toEqual([]);
});

test('MOV errors lead to recovery instructions and allow another recording', async ({ page }) => {
  await page.goto('/compress-mov-to-mp4/');
  await pick(page, { name: 'broken.mov', mimeType: 'video/quicktime', buffer: Buffer.from('invalid') });
  await page.getByRole('link', { name: 'Get help opening an iPhone MOV' }).click();
  await expect(page.locator('#mov-help')).toBeInViewport();
  await page.getByRole('button', { name: 'Choose another video' }).click();
  await pick(page, fixture('h264-aac.mov'));
  await waitReady(page);
  await expect(page.locator('[name=preset]:checked')).toHaveValue('balanced');
});

test('format examples, size links and MOV help are readable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto('/compress-mp4/');
  await expect(page.locator('#mp4-controls')).toBeHidden();
  await expect(page.locator('#mp4-targets a')).toHaveCount(5);
  await expect(page.getByText('132 KB', { exact: true })).toBeVisible();
  await page.goto('/compress-mov-to-mp4/');
  await expect(page.locator('#mov-controls')).toBeHidden();
  await expect(page.locator('#mov-help')).toBeVisible();
  await expect(page.getByText('160 KB', { exact: true })).toBeVisible();
  await page.close();
});
