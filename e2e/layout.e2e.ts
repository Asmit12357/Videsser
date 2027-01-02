import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { TRANSLATED_LANGS } from '../src/i18n/languages';
import { choose, el, encoder, fixture, hookEncoder, openTool, pick, tool, waitReady, watch } from './helpers';

// The layout at the widths people actually use, from the smallest phone to a wide desktop, in Chrome.
// This is the browser resizing its window, not a real device; mobile.e2e.ts adds touch and phone screens.

const WIDTHS = [320, 375, 390, 768, 1024, 1440];
const ENGLISH = ['/', '/discord-video-compressor/', '/compress-mp4/', '/compress-mov-to-mp4/', '/how-it-works/', '/about/', '/contact/', '/privacy/', '/terms/', '/no-such-page', '/500.html'];

/**
 * Everything that makes a layout unusable: sideways scrolling, controls off the edge or covered by
 * something else, and words cut off by a box too small for them.
 */
async function layoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const width = document.documentElement.clientWidth;
    const name = (node: Element) =>
      `${node.tagName.toLowerCase()} "${(node.getAttribute('aria-label') ?? node.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}"`;
    // checkVisibility() also leaves out what a closed <details> holds, such as the language menu's links.
    const shown = (node: Element) => {
      const box = node.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && node.checkVisibility({ visibilityProperty: true }) && !node.closest('.sr-only');
    };

    if (document.documentElement.scrollWidth > width) problems.push(`the page scrolls sideways (${document.documentElement.scrollWidth} px wide)`);

    // The hidden file and radio inputs are worked through the label around them, so that is what must be reachable.
    const controls = [...document.querySelectorAll('a[href], button, summary, select, input:not(.sr-only), [data-tool] label')].filter(shown);
    for (const control of controls) {
      const box = control.getBoundingClientRect();
      if (box.left < -1 || box.right > width + 1) problems.push(`${name(control)} runs off the screen`);
      // Something else on top of a control's middle would take its clicks.
      const x = Math.min(Math.max(box.left + box.width / 2, 0), width - 1);
      const y = box.top + box.height / 2;
      if (y < 0 || y >= innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      if (hit && !control.contains(hit) && !hit.contains(control)) problems.push(`${name(control)} is covered by ${name(hit)}`);
    }

    // Text wider than its box. A cut-off file name is shown with "…" on purpose.
    for (const node of document.querySelectorAll('h1, h2, h3, p, dt, dd, legend, label, summary, button, a, li')) {
      if (!shown(node) || node.classList.contains('truncate') || getComputedStyle(node).display === 'inline') continue;
      if (node.scrollWidth > node.clientWidth + 1) problems.push(`${name(node)} is wider than its box (${node.scrollWidth} > ${node.clientWidth})`);
    }
    return problems;
  });
}

/** Checks the page as it is now at every width, scrolling through it so controls lower down are tested too. */
async function expectFitsEveryWidth(page: Page, label: string) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const problems = new Set<string>();
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let top = 0; top < height; top += 700) {
      await page.evaluate((y) => scrollTo(0, y), top);
      for (const problem of await layoutProblems(page)) problems.add(problem);
    }
    await page.evaluate(() => scrollTo(0, 0));
    expect([...problems], `${label} at ${width} px`).toEqual([]);
  }
}

for (const path of [...ENGLISH, ...TRANSLATED_LANGS.map((lang) => `/${lang}/`)]) {
  test(`${path} fits from 320 to 1440 px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // the headline at its final width
    await page.goto(path);
    await expectFitsEveryWidth(page, path);
  });
}

test('every step of the tool fits from 320 to 1440 px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await hookEncoder(page);
  const log = await watch(page);
  await openTool(page);
  await expectFitsEveryWidth(page, 'choosing a file');

  // A long name with no spaces is the hardest case for a narrow screen.
  await pick(page, { name: `${'a-very-long-file-name-without-any-spaces-'.repeat(4)}.mp4`, mimeType: 'video/mp4', buffer: await readFile(fixture('h264-aac-360p.mp4')) });
  await waitReady(page);
  await page.getByText('More options', { exact: true }).click();
  await expectFitsEveryWidth(page, 'settings with More options open');
  await choose(page, { target: { value: '0.01' } });
  await expect(el(page, 'targetHint')).toHaveClass(/text-danger/);
  await expectFitsEveryWidth(page, 'a size target with its warning');
  await choose(page, { target: { value: '0.5' } });

  await encoder(page, { slowMs: 30 });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'working');
  await expectFitsEveryWidth(page, 'compressing');
  await encoder(page, { slowMs: 0 });
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  await expectFitsEveryWidth(page, 'the result');

  await page.getByRole('button', { name: 'Change settings' }).click();
  await encoder(page, { fail: true });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'error');
  await expectFitsEveryWidth(page, 'an error');
  expect(log.pageErrors).toEqual([]);
});

test('the Discord quick picks fit from 320 to 1440 px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await watch(page);
  await page.goto('/discord-video-compressor/');
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await expectFitsEveryWidth(page, 'Discord settings');
});

test('the language menu opens on screen at every width, and closes with Escape', async ({ page }) => {
  for (const path of ['/', '/how-it-works/', '/ja/about/']) {
    await page.goto(path);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator('[data-lang-menu] summary').click();
      const menu = page.locator('[data-lang-menu] ul');
      await expect(menu).toBeVisible();
      const box = (await menu.boundingBox())!;
      expect(box.x, `${path} at ${width} px`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${path} at ${width} px`).toBeLessThanOrEqual(width);
      expect(await layoutProblems(page), `${path} at ${width} px with the menu open`).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }
  }
});

test('at 200% text size the pages still fit a 1280 px window', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of [...ENGLISH, ...TRANSLATED_LANGS.map((lang) => `/${lang}/`)]) {
    await page.goto(path);
    // What a browser's "text size" setting does: every rem-based size doubles.
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await layoutProblems(page), path).toEqual([]);
  }
});

test.describe('light and dark mode', () => {
  test('the theme button switches, is remembered on every page, and can go back to the device setting', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/how-it-works/');
    const button = page.getByRole('button', { name: 'Dark mode' });
    const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    const light = await background();
    await expect(button).toHaveAttribute('aria-pressed', 'false');

    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const dark = await background();
    expect(dark).not.toBe(light);

    // Remembered after a reload and on the next page, before anything is drawn.
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await background()).toBe(dark);
    await expectFitsEveryWidth(page, 'the home page, dark');

    // Pressing it again goes back to following the device, and forgets the choice.
    await button.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
    expect(await background()).toBe(light);

    // Then the device decides: its own dark mode looks the same as the button's.
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(await background()).toBe(dark);
  });

  test('a page whose storage is blocked still switches theme', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('blocked', 'SecurityError'); } });
    });
    const log = await watch(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(log.pageErrors).toEqual([]);
  });
});
