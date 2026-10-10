import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { probe } from './media';
import { compress, download, el, encoder, fixture, hookEncoder, openTool, pick, states, tool, waitReady, watch, choose } from './helpers';

const NOT_VIDEO = "That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.";
const UNREADABLE =
  "This file couldn't be read. It may be damaged, or in a format we don't support yet. Try an MP4, MOV, MKV or WebM file.";

/** The error screen must say what happened in plain words, with no code, URLs or stack traces. */
async function expectError(page: Page, message: string | RegExp) {
  await expect(tool(page)).toHaveAttribute('data-state', 'error', { timeout: 60_000 });
  await expect(el(page, 'errorMessage')).toHaveText(message);
  expect(await el(page, 'errorMessage').textContent()).not.toMatch(/https?:|\.js\b|\bat \w|TypeError|undefined|null/);
}

async function startOver(page: Page) {
  await page.getByRole('button', { name: 'Choose another video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await expect(el(page, 'input')).toHaveValue('');
}

test.describe('files that are not usable videos are turned away clearly', () => {
  const words = Buffer.from('just some words, not a video');
  const cases = [
    { name: 'notes.txt', mimeType: 'text/plain', buffer: words, message: NOT_VIDEO },
    { name: 'empty.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(0), message: UNREADABLE },
    { name: 'renamed-text.mp4', mimeType: 'video/mp4', buffer: words, message: UNREADABLE },
  ];
  for (const c of cases) {
    test(c.name, async ({ page }) => {
      const log = await watch(page);
      await openTool(page);
      await pick(page, c);
      await expectError(page, c.message);
      await startOver(page);
      expect(log.pageErrors).toEqual([]);
    });
  }

  test('a real video with a .txt name is judged by its name and type', async ({ page }) => {
    await watch(page);
    await openTool(page);
    await pick(page, { name: 'clip.txt', mimeType: 'text/plain', buffer: await readFile(fixture('no-audio.mp4')) });
    await expectError(page, NOT_VIDEO);
  });

  test('a cut-off MP4 ends in a clear error, not a stuck screen', async ({ page }) => {
    await watch(page);
    await openTool(page);
    const whole = await readFile(fixture('h264-aac-360p.mp4'));
    await pick(page, { name: 'cut-off.mp4', mimeType: 'video/mp4', buffer: whole.subarray(0, Math.floor(whole.length * 0.4)) });
    // Its index survives, so it may open. Either way it has to end in a clear outcome.
    const opened = await expect
      .poll(
        () =>
          page.evaluate(() => {
            const state = document.querySelector<HTMLElement>('[data-tool]')!.dataset.state;
            const button = document.querySelector<HTMLButtonElement>('[data-el="compressButton"]')!;
            return state === 'error' ? 'error' : state === 'ready' && !button.disabled ? 'ready' : 'reading';
          }),
        { timeout: 30_000 },
      )
      .not.toBe('reading')
      .then(() => tool(page).getAttribute('data-state'));
    if (opened === 'ready') {
      await page.getByRole('button', { name: 'Compress video' }).click();
      await expect(tool(page)).not.toHaveAttribute('data-state', /ready|working/, { timeout: 90_000 });
    }
    const state = await tool(page).getAttribute('data-state');
    expect(['error', 'done']).toContain(state);
    if (state === 'error') await expect(el(page, 'errorMessage')).toContainText(/damaged|couldn't be read/);
    else {
      // It may keep what it could read, but it must say the result is shorter.
      await expect(el(page, 'doneNote')).toBeVisible();
      await expect(el(page, 'doneNote')).toContainText(
        /^Only the first 0:0\d of this video could be read, so the compressed copy is shorter\. The original file may be damaged\./,
      );
      // And what it kept must still be a real, playable video.
      const info = await probe((await download(page, test.info())).path);
      expect(info.video?.codec).toBe('avc');
      expect(info.video!.frames).toBeGreaterThan(0);
      test.info().annotations.push({ type: 'outcome', description: `done: ${info.video!.frames} frames, ${info.durationSec.toFixed(2)} s` });
    }
    if (state === 'error') test.info().annotations.push({ type: 'outcome', description: `error: ${await el(page, 'errorMessage').textContent()}` });
  });

  test('after an error, a good video works', async ({ page }) => {
    await watch(page);
    await openTool(page);
    await pick(page, { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('words') });
    await expectError(page, NOT_VIDEO);
    await startOver(page);
    await pick(page, fixture('no-audio.mp4'));
    await waitReady(page);
    await compress(page);
  });
});

test('a filename with HTML in it is shown as text and never run', async ({ page }, testInfo) => {
  await watch(page);
  await openTool(page);
  const name = '<img src=x onerror="window.__xss=1">.mp4';
  await pick(page, { name, mimeType: 'video/mp4', buffer: await readFile(fixture('no-audio.mp4')) });
  await expect(el(page, 'fileName')).toHaveText(name);
  await expect(page.locator('[data-tool] img')).toHaveCount(0);
  await waitReady(page);
  await compress(page);
  const out = await download(page, testInfo);
  expect(out.name).not.toMatch(/[<>"]/);
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
});

test.describe('size targets that cannot work are explained, and nothing starts', () => {
  const cases: [string, string | RegExp][] = [
    ['0', 'Enter a size greater than zero.'],
    ['-5', 'Enter a size greater than zero.'],
    ['', 'Enter a size greater than zero.'],
    ['99', /^That's not smaller than the original \(.+\)\. Choose a smaller size\.$/],
    ['0.01', /^Too small for a 0:03 video\. Try at least .+\.$/],
  ];
  for (const [value, message] of cases) {
    test(`"${value}" MB`, async ({ page }) => {
      await watch(page);
      await openTool(page);
      await pick(page, fixture('h264-aac-360p.mp4'));
      await waitReady(page);
      await choose(page, { target: { value, unit: 'MB' } });
      const hint = el(page, 'targetHint');
      await expect(hint).toHaveText(message);
      await expect(hint).toHaveClass(/text-danger/);
      await page.getByRole('button', { name: 'Compress video' }).click();
      await expect(page.getByLabel('Aim for about')).toBeFocused();
      await expect(tool(page)).toHaveAttribute('data-state', 'ready');
      expect(await states(page)).not.toContain('working');
    });
  }
});

test('there is no way to start without a video', async ({ page }) => {
  await watch(page);
  await openTool(page);
  await expect(page.getByRole('button', { name: 'Compress video' })).toBeHidden();
});

test('a double click starts one job, not two', async ({ page }, testInfo) => {
  await watch(page);
  await openTool(page);
  await pick(page, fixture('no-audio.mp4'));
  await waitReady(page);
  await page.getByRole('button', { name: 'Compress video' }).dblclick();
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  expect((await states(page)).filter((s) => s === 'working')).toHaveLength(1);
  const info = await probe((await download(page, testInfo)).path);
  expect(info.video?.codec).toBe('avc');
});

test('cancel stops the job, and compressing again works', async ({ page }) => {
  await hookEncoder(page);
  await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await encoder(page, { slowMs: 40 });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'working');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'ready');
  await expect(el(page, 'live')).toHaveText('Cancelled.');
  await encoder(page, { slowMs: 0 });
  await compress(page);
});

test('leaving mid-job asks first, and the page comes back clean', async ({ page }) => {
  await hookEncoder(page);
  await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await encoder(page, { slowMs: 40 });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'working');
  const dialogs: string[] = [];
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.type());
    void dialog.accept();
  });
  await page.reload();
  expect(dialogs).toEqual(['beforeunload']);
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
});

test('when the encoder fails, the error is plain and "Try again" recovers', async ({ page }, testInfo) => {
  await hookEncoder(page);
  await watch(page);
  await openTool(page);
  await pick(page, fixture('no-audio.mp4'));
  await waitReady(page);
  await encoder(page, { fail: true });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expectError(page, 'Compression stopped unexpectedly. Try the Balanced preset, or a lower resolution.');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'ready');
  await encoder(page, { fail: false });
  await compress(page);
  const info = await probe((await download(page, testInfo)).path);
  expect(info.video?.codec).toBe('avc');
});

test('a browser without WebCodecs gets a clear message instead of a broken tool', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as Partial<typeof window>).VideoEncoder;
    delete (window as Partial<typeof window>).VideoDecoder;
  });
  const log = await watch(page);
  await page.goto('/');
  await expectError(page, "This browser can't compress video yet. Try the latest Chrome, Edge, Safari or Firefox on a computer.");
  expect(log.pageErrors).toEqual([]);
});

test('if the video library cannot download, the message says what to do', async ({ page }) => {
  const log = await watch(page);
  await page.route('**/_astro/engine.*.js', (route) => route.abort());
  await openTool(page);
  await pick(page, fixture('no-audio.mp4'));
  await expectError(page, "The compressor couldn't load. Check your internet connection, then reload the page.");
  expect(log.pageErrors).toEqual([]);
});
