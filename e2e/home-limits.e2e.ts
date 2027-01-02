import { expect, test } from '@playwright/test';
import { TRANSLATED_LANGS } from '../src/i18n/languages';
import { fixture, pick, waitReady } from './helpers';

const targets = [[5, 4.5], [8, 7], [10, 9.5], [25, 22], [50, 45]] as const;

test.describe('Static upload links', () => {
  test.use({ javaScriptEnabled: false });

  test('only the English homepage offers the five suggested targets', async ({ page, request }) => {
    await page.goto('/');
    const links = page.getByRole('navigation', { name: 'Choose your upload limit' }).locator('li a');
    await expect(links).toHaveCount(targets.length);
    for (const [i, [limit, target]] of targets.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', '/compress-video-to-' + limit + 'mb/');
      await expect(links.nth(i)).toHaveAccessibleName('Compress video under ' + limit + ' MB Aim for ' + target + ' MB');
    }
    for (const lang of TRANSLATED_LANGS) {
      const response = await request.get('/' + lang + '/');
      expect(response.status()).toBe(200);
      expect(await response.text()).not.toContain('id="upload-limits"');
    }
    await page.getByRole('link', { name: 'email attachment calculator' }).click();
    await expect(page.locator('#attachment-calculator')).toBeInViewport();
  });
});

test('upload targets fit inside their links on phones and desktops', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 800, 801, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    const boxes = await page.locator('#upload-limits li a').evaluateAll(links => links.map(link => {
      const box = link.getBoundingClientRect();
      const fits = Array.from(link.children).every(child => {
        const rect = child.getBoundingClientRect();
        return rect.left >= box.left && rect.right <= box.right && rect.top >= box.top && rect.bottom <= box.bottom;
      });
      return fits && box.left >= 0 && box.right <= innerWidth && box.height >= 44;
    }));
    expect(boxes, 'viewport width ' + width).toEqual(targets.map(() => true));
  }
});

test('each homepage link opens the advertised compressor preset by keyboard', async ({ page }) => {
  for (const [limit, target] of targets) {
    await page.goto('/');
    const path = '/compress-video-to-' + limit + 'mb/';
    await page.locator('#upload-limits a[href="' + path + '"]').press('Enter');
    await expect(page).toHaveURL(path);
    await pick(page, fixture('1080p.mp4'));
    await waitReady(page);
    await expect(page.locator('input[name="mode"]:checked')).toHaveValue('target');
    await expect(page.locator('#target-size')).toHaveValue(String(target));
    await expect(page.locator('#target-unit')).toHaveValue('MB');
  }
});
