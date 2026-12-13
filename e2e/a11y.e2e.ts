import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { TRANSLATED_LANGS, TRANSLATED_PAGES, localePath } from '../src/i18n/languages';
import { choose, compress, el, encoder, fixture, hookEncoder, openTool, pick, tool, waitReady, watch } from './helpers';

// axe-core finds what a machine can (names, labels, contrast, landmarks, ARIA). The keyboard tests
// below cover what it can't: that the job can be done without a mouse, and focus is always visible.

const ENGLISH = [...TRANSLATED_PAGES, '/privacy/', '/terms/', '/compress-mp4/', '/compress-video-to-10mb/', '/compress-video-to-25mb/'];
const PAGES = [
  ...ENGLISH,
  ...TRANSLATED_LANGS.flatMap((lang) => TRANSLATED_PAGES.map((page) => localePath(lang, page))),
  '/no-such-page',
  '/500.html',
  '/ja/404.html',
];

async function expectNoViolations(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const found = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`);
  expect(found, label).toEqual([]);
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    for (const path of PAGES) {
      test(`${path} has no problems axe can find`, async ({ page }) => {
        await page.goto(path);
        await expectNoViolations(page, path);
      });
    }

    test('every step of the tool has no problems axe can find', async ({ page }) => {
      await hookEncoder(page);
      await watch(page);
      await openTool(page);
      await expectNoViolations(page, 'choosing a file');

      await pick(page, fixture('h264-aac-360p.mp4'));
      await waitReady(page);
      await page.getByText('More options', { exact: true }).click();
      await expectNoViolations(page, 'settings, quality');
      await choose(page, { target: { value: '0.01' } });
      await expect(el(page, 'targetHint')).toHaveClass(/text-danger/);
      await expectNoViolations(page, 'settings, a size target that is too small');
      await choose(page, { target: { value: '0.5' } });

      await encoder(page, { slowMs: 30 });
      await page.getByRole('button', { name: 'Compress video' }).click();
      await expect(tool(page)).toHaveAttribute('data-state', 'working');
      await expectNoViolations(page, 'compressing');
      await encoder(page, { slowMs: 0 });
      await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
      await expectNoViolations(page, 'the result');

      await page.getByRole('button', { name: 'Change settings' }).click();
      await encoder(page, { fail: true });
      await page.getByRole('button', { name: 'Compress video' }).click();
      await expect(tool(page)).toHaveAttribute('data-state', 'error');
      await expectNoViolations(page, 'an error');
    });
  });
}

/** Presses Tab until `done` says to stop, and returns a name for each control that got focus. */
async function tabUntil(page: Page, done: (name: string) => boolean, max = 30): Promise<string[]> {
  const names: string[] = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement;
      const label = active.getAttribute('aria-label') ?? (active as HTMLInputElement).labels?.[0]?.textContent ?? active.textContent ?? '';
      const type = active.tagName === 'INPUT' ? `[${active.getAttribute('type')}]` : '';
      return `${active.tagName.toLowerCase()}${type} ${label.replace(/\s+/g, ' ').trim()}`;
    });
    names.push(name);
    if (done(name)) return names;
  }
  throw new Error(`Never reached the control. Focus went: ${names.join(' → ')}`);
}

test('"Skip to content" leads straight to the compressor', async ({ page }) => {
  for (const path of ['/', '/discord-video-compressor/', '/fr/']) {
    await page.goto(path);
    await page.keyboard.press('Tab');
    await expect(page.locator('a[href="#main"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    // The file picker is the first thing after the header. Skipping past it would land below the tool.
    await expect(el(page, 'input'), path).toBeFocused();
  }
});

test('the whole job can be done with the keyboard alone', async ({ page }, testInfo) => {
  const log = await watch(page);
  await openTool(page);
  await tabUntil(page, (name) => name.startsWith('input[file]'));

  const chooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Space');
  await (await chooser).setFiles(fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  // The settings step takes focus, so the next Tab goes into it rather than back to the top.
  await expect(page.locator('[data-panel="ready"]')).toBeFocused();

  const order = await tabUntil(page, (name) => name.startsWith('input[radio] Pick a quality'));
  expect(order[0]).toBe('button Change video');
  // Arrow keys move between the two ways of compressing, like any group of radio buttons.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByLabel('Aim for about')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Aim for about')).toBeFocused();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('0.5');
  await expect(el(page, 'targetHint')).toHaveClass(/text-muted/);

  // Through the size unit and "More options", to the button.
  const rest = await tabUntil(page, (name) => name === 'button Compress video');
  expect(rest).toEqual(['select Unit', 'summary More options', 'button Compress video']);
  await page.keyboard.press('Enter');
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  await expect(page.locator('[data-panel="done"]')).toBeFocused();
  await expect(el(page, 'live')).toHaveText(/^Done\. Saved \d+ percent\.$/);

  // The preview's own play controls come first, then the download.
  await tabUntil(page, (name) => name === 'a Download compressed video');
  const [file] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
  expect(file.suggestedFilename()).toBe('h264-aac-360p-compressed.mp4');
  await file.saveAs(testInfo.outputPath(file.suggestedFilename()));

  // And back to the start, still by keyboard.
  await tabUntil(page, (name) => name === 'button Compress another');
  await page.keyboard.press('Enter');
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  expect(log.pageErrors).toEqual([]);
});

test('every control shows where the keyboard focus is', async ({ page }) => {
  await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await page.getByText('More options', { exact: true }).click();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  const missing: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const result = await page.evaluate(() => {
      const active = document.activeElement as HTMLElement;
      if (active === document.body) return null;
      const ring = (el: Element | null) => {
        if (!el) return false;
        const style = getComputedStyle(el);
        return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
      };
      // Hidden inputs (the file picker, the tiles) show their ring on the label around them.
      const shown = ring(active) || ring(active.closest('label'));
      const name = `${active.tagName.toLowerCase()} ${(active.getAttribute('aria-label') ?? (active as HTMLInputElement).labels?.[0]?.textContent ?? active.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}`;
      return { name, shown, path: [...document.querySelectorAll('*')].indexOf(active) };
    });
    if (!result) break;
    const key = `${result.path}`;
    if (seen.has(key)) break; // back to the start of the page
    seen.add(key);
    if (!result.shown) missing.push(result.name);
  }
  expect(seen.size).toBeGreaterThan(15);
  expect(missing).toEqual([]);
});

test('errors are announced and take focus, so a screen reader hears them', async ({ page }) => {
  await watch(page);
  await openTool(page);
  await pick(page, { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('words') });
  await expect(tool(page)).toHaveAttribute('data-state', 'error');
  await expect(page.locator('[data-panel="error"]')).toBeFocused();
  await expect(page.getByRole('status')).toHaveText("That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.");
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing moves on its own: no headline squeeze and no sliding bars', async ({ page }) => {
    await watch(page);
    await openTool(page);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await pick(page, fixture('no-audio.mp4'));
    await waitReady(page);
    await compress(page);
    for (const name of ['sizeBarKept', 'barFill']) {
      const seconds = await el(page, name).evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration));
      expect(seconds, name).toBeLessThan(0.01);
    }
  });
});
