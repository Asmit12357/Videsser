import { expect, test } from '@playwright/test';
import { compress, download, fixture, pick, waitReady } from './helpers';
import { probe } from './media';

const cases = [
  { slug: 'compress-mp4', sizes: [], mode: 'preset' },
  { slug: 'compress-video-to-10mb', sizes: [9.5], mode: 'target' },
  { slug: 'compress-video-to-25mb', sizes: [24, 18], mode: 'target' },
  { slug: 'email-video-compressor', sizes: [20, 16], mode: 'target' },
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
