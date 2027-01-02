import { expect, test } from '@playwright/test';
import { compress, download, fixture, pick, waitReady } from './helpers';
import { probe } from './media';

const cases = [
  { slug: 'compress-mp4', sizes: [], mode: 'preset' },
  { slug: 'compress-video-to-5mb', sizes: [4.5], mode: 'target' },
  { slug: 'compress-video-to-8mb', sizes: [7], mode: 'target' },
  { slug: 'compress-video-to-50mb', sizes: [45], mode: 'target' },
  { slug: 'compress-video-to-10mb', sizes: [9.5], mode: 'target' },
  { slug: 'compress-video-to-25mb', sizes: [22, 16], mode: 'target' },
  { slug: 'email-video-compressor', sizes: [16, 13], mode: 'target' },
  { slug: 'whatsapp-video-compressor', sizes: [60, 15], mode: 'target' },
  { slug: 'compress-mov-to-mp4', sizes: [18], mode: 'preset' },
  { slug: 'private-video-compressor', sizes: [], mode: 'preset' },
];

for (const { slug, sizes, mode } of cases) {
  test(slug + ' opens in the intended mode and exports H.264 MP4', async ({ page }, info) => {
    await page.goto('/' + slug + '/');
    await pick(page, fixture(slug === 'compress-mov-to-mp4' ? 'h264-aac.mov' : '1080p.mp4'));
    await waitReady(page);
    await expect(page.locator('input[name="mode"]:checked')).toHaveValue(mode);
    if (mode === 'preset') await expect(page.locator('input[name="preset"]:checked')).toHaveValue('balanced');
    if (sizes.length) {
      if (mode === 'preset') await page.getByText('Hit a file size', { exact: true }).click();
      const value = page.getByLabel('Aim for about');
      await expect(value).toHaveValue(String(sizes[0]));
      for (const size of sizes) {
        await page.locator('label.tile').filter({ has: page.locator('input[name="limit"][value="' + size + '"]') }).click();
        await expect(value).toHaveValue(String(size));
      }
      await page.locator('label.tile', { hasText: 'Another size' }).click();
      await expect(value).toBeFocused();
      await value.fill('0.35');
      if (mode === 'preset') await page.getByText('Pick a quality', { exact: true }).click();
    }
    await compress(page);
    const out = await download(page, info);
    expect(out.name).toMatch(/\.mp4$/);
    expect((await probe(out.path)).video?.codec).toBe('avc');
  });
}

test('email estimates match the examples and carry through to the compressor', async ({ page }) => {
  await page.goto('/email-video-compressor/');
  const limit = page.locator('#message-limit');
  const other = page.locator('#other-files');
  const result = page.locator('#budget-result');
  const apply = page.locator('#apply-budget');
  for (const row of await page.locator('#attachment-calculator tbody tr').all()) {
    const [cap, files, target] = (await row.locator('th,td').allTextContents()).map(text => parseFloat(text) || 0);
    await limit.fill(String(cap));
    await other.fill(String(files));
    await expect(result).toHaveText(`Suggested video target: ${target} MB`);
    const encodedBytes = (target * 1024 ** 2 + files * 1_000_000) * (4 / 3) * (78 / 76);
    expect(encodedBytes + 1_000_000).toBeLessThan(cap * 1_000_000);
  }
  await limit.fill('25');
  for (const invalid of ['-1', '', '25', '100']) {
    await other.fill(invalid);
    await expect(apply).toBeDisabled();
  }
  await other.fill('2');
  await apply.click();
  await pick(page, fixture('1080p.mp4'));
  await waitReady(page);
  await expect(page.locator('#target-size')).toHaveValue('14');
  await expect(page.locator('input[name="limit"]:checked')).toHaveValue('');
  await page.locator('#target-unit').selectOption('GB');
  await other.fill('0');
  await apply.click();
  await expect(page.locator('#target-unit')).toHaveValue('MB');
  await expect(page.locator('#target-size')).toHaveValue('16');
  await expect(page.locator('input[name="limit"]:checked')).toHaveValue('16');
});

test('the email calculator fits narrow screens and can be reached from the upload guide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/compress-video-to-25mb/');
  await page.locator('a[href="/email-video-compressor/#attachment-calculator"]').click();
  await expect(page.locator('#attachment-calculator')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.locator('#message-limit').fill('20');
  await page.locator('#other-files').fill('0.5');
  await page.locator('#apply-budget').click();
  await expect(page.locator('#target-size')).toHaveValue('12');
  await expect(page.locator('#tool input[type="file"]')).toBeFocused();
});

test('WhatsApp upload time estimates handle slow, fast and invalid connections', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/whatsapp-video-compressor/');
  await page.locator('a[href="#whatsapp-time"]').click();
  const speed = page.locator('#upload-speed');
  await expect(speed).toBeInViewport();
  const times = page.locator('[data-time-mb]');
  await expect(times).toHaveText(['4 min 12 sec', '1 min 3 sec']);
  await speed.fill('10');
  await expect(times).toHaveText(['51 sec', '13 sec']);
  for (const invalid of ['', '0', '-1']) {
    await speed.fill(invalid);
    await expect(page.locator('#speed-error')).toBeVisible();
    await expect(times).toHaveText(['—', '—']);
  }
  await speed.fill('0.5');
  await expect(page.locator('#speed-error')).toBeHidden();
  await expect(times).toHaveText(['16 min 47 sec', '4 min 12 sec']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.locator('#whatsapp-time a[href="#tool"]').click();
  await expect(page.locator('#tool')).toBeInViewport();
});

const checkedSizes = [5, 8, 10, 50];
for (const cap of checkedSizes) {
  test('compress-video-to-' + cap + 'mb checks byte boundaries locally on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/compress-video-to-' + cap + 'mb/');
    await page.getByRole('link', { name: 'Check my file size' }).click();
    await expect(page.locator('#size-check')).toBeInViewport();
    const file = page.getByLabel('Check a saved video');
    const result = page.locator('#size-result');
    const limit = cap * 1_000_000;
    const requests: string[] = [];
    page.on('request', request => requests.push(request.url()));
    for (const [bytes, expected] of [
      [limit - 1, '1 byte under the limit'],
      [limit, 'Exactly at the limit'],
      [limit + 1, '1 byte over the limit'],
      [0, 'This file is empty'],
    ] as const) {
      await file.evaluate((input: HTMLInputElement, length) => {
        const files = new DataTransfer();
        files.items.add(new File([new Uint8Array(length)], 'clip.mp4', { type: 'video/mp4' }));
        input.files = files.files;
        input.dispatchEvent(new Event('change'));
      }, bytes);
      await expect(result).toContainText(expected);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await file.setInputFiles([]);
    await expect(result).toBeEmpty();
    expect(requests).toEqual([]);
  });
}

test('the 10 MB checker leaves the selected video and target intact', async ({ page }) => {
  await page.goto('/compress-video-to-10mb/');
  await pick(page, fixture('1080p.mp4'));
  await waitReady(page);
  const target = page.locator('#target-size');
  await expect(target).toHaveValue('9.5');
  await expect(target).toHaveAccessibleDescription(/strict 10 MB limit/);
  await page.locator('label.tile', { hasText: 'Another size' }).click();
  await target.fill('7');
  await page.getByLabel('Check a saved video').setInputFiles(fixture('h264-aac-360p.mp4'));
  await expect(page.locator('#size-result')).toContainText('under the limit');
  await page.getByRole('link', { name: 'Back to the compressor' }).click();
  await expect(page.locator('#tool')).toBeInViewport();
  await expect(page.locator('#tool')).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('#tool [data-el="fileName"]')).toHaveText('1080p.mp4');
  await expect(target).toHaveValue('7');
});

test('size pages link to all five sizes without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  for (const cap of [5, 8, 10, 25, 50]) {
    await page.goto('/compress-video-to-' + cap + 'mb/');
    const nav = page.getByRole('navigation', { name: 'More video tools' });
    for (const size of [5, 8, 10, 25, 50]) {
      await expect(nav.getByRole('link', { name: 'Compress to ' + size + ' MB', exact: true }))
        .toHaveAttribute('href', '/compress-video-to-' + size + 'mb/');
    }
    if (checkedSizes.includes(cap)) {
      await expect(page.locator('#check-controls')).toBeHidden();
      await expect(page.locator('#size-check')).toBeVisible();
      await expect(page.locator('tbody tr')).not.toHaveCount(0);
    }
  }
  await page.close();
});
