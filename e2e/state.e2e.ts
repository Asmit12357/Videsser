import { expect, test, type Page } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';
import { planOutput } from '../src/lib/plan';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';
import { probe, sourceInfo } from './media';
import {
  choose,
  compress,
  download,
  el,
  encoder,
  encoderConfigs,
  expectHonestResult,
  fixture,
  hookEncoder,
  liveObjectUrls,
  openTool,
  pick,
  recordEncoders,
  states,
  tool,
  waitReady,
  watch,
  type Options,
} from './helpers';

// How the tool moves between its steps: what reaches the encoder, what is let go between jobs, and
// how it recovers. Everything runs through the real page and the browser's real encoder.

const NOT_VIDEO = "That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.";
const NO_SUPPORT = "This browser can't compress video yet. Try the latest Chrome, Edge, Safari or Firefox on a computer.";

/** Whether the page can still read a result's address: a released one can't be fetched. */
const readable = (page: Page, url: string) =>
  page.evaluate((u) => fetch(u).then(() => true, () => false), url);

test.describe('the settings on screen are the settings the encoder gets', () => {
  const source = fixture('h264-aac-360p.mp4');
  const cases: { name: string; options: Options; settings: Partial<CompressSettings> }[] = [
    { name: 'Balanced, untouched', options: {}, settings: {} },
    { name: 'Smallest file, 24 fps, no sound', options: { preset: 'Smallest file', fps: '24', mute: true }, settings: { preset: 'small', fps: 24, muteAudio: true } },
    { name: 'Best quality with the level set to 20', options: { preset: 'Best quality', quality: 20 }, settings: { preset: 'high', crf: 20 } },
    { name: 'a 0.5 MB size target', options: { target: { value: '0.5', unit: 'MB' } }, settings: { mode: 'target', targetBytes: 0.5 * 1024 ** 2 } },
  ];
  for (const c of cases) {
    test(c.name, async ({ page }) => {
      await recordEncoders(page);
      const log = await watch(page);
      await openTool(page);
      await pick(page, source);
      await waitReady(page);
      await choose(page, c.options);
      await compress(page);

      const info = await sourceInfo(source);
      const plan = planOutput({ ...DEFAULT_SETTINGS, ...c.settings }, info);
      const { video, audio } = await encoderConfigs(page);
      // The library sets the encoder up again, the same way, if the browser takes it back mid-job.
      expect(video.length).toBeGreaterThanOrEqual(1);
      for (const config of video) {
        expect(config).toMatchObject({ width: plan.width, height: plan.height, bitrate: plan.videoBps, framerate: plan.frameRate ?? undefined });
        expect(config.codec).toMatch(/^avc1\./);
      }
      // Sound is dropped, copied as it is (AAC already at the planned rate), or made into AAC at that rate.
      const copied = (await probe(source)).audio?.codec === 'aac' && info.audioBps! <= plan.audioBps! * 1.05;
      if (plan.audioBps === null || copied) expect(audio).toEqual([]);
      else {
        expect(audio.length).toBeGreaterThanOrEqual(1);
        for (const config of audio) expect(config).toMatchObject({ codec: 'mp4a.40.2', bitrate: plan.audioBps });
      }
      test.info().annotations.push({ type: 'encoder', description: JSON.stringify({ video: video[0], audio: audio[0] ?? null }) });
      expect(log.pageErrors).toEqual([]);
    });
  }
});

test('a new job never shows or offers the previous result', async ({ page }, testInfo) => {
  const log = await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await compress(page);
  const first = (await el(page, 'download').getAttribute('href'))!;
  expect(await readable(page, first)).toBe(true);

  // Back to the start: the result and the preview are let go, and nothing is left to download.
  await page.getByRole('button', { name: 'Compress another' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await expect(page.getByRole('link', { name: /^Download/ })).toBeHidden();
  expect(await readable(page, first)).toBe(false);
  expect(await liveObjectUrls(page)).toBe(0);

  // A different file: what is shown and what is downloaded both describe it, not the first one.
  const second = fixture('no-audio.mp4');
  await pick(page, second);
  await expect(el(page, 'fileName')).toHaveText('no-audio.mp4');
  await waitReady(page);
  await compress(page);
  const secondUrl = (await el(page, 'download').getAttribute('href'))!;
  expect(secondUrl).not.toBe(first);
  const out = await download(page, testInfo);
  expect(out.name).toBe('no-audio-compressed.mp4');
  await expectHonestResult(page, (await stat(second)).size, out.bytes);
  expect((await probe(out.path)).audio).toBeNull();

  // "Change settings" lets the result go too, and the next one follows the new settings.
  await page.getByRole('button', { name: 'Change settings' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'ready');
  expect(await readable(page, secondUrl)).toBe(false);
  await choose(page, { preset: 'Smallest file' });
  await compress(page);
  const smaller = await probe((await download(page, testInfo)).path);
  expect(smaller.video).toMatchObject({ codec: 'avc', displayHeight: 240 });
  expect(await liveObjectUrls(page)).toBeLessThanOrEqual(2);
  expect(log.pageErrors).toEqual([]);
});

test('while a job runs, a video dropped or pasted on the page is ignored', async ({ page }, testInfo) => {
  await hookEncoder(page);
  const log = await watch(page);
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await encoder(page, { slowMs: 30 });
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'working');

  await page.evaluate(() => {
    const data = new DataTransfer();
    data.items.add(new File([new Uint8Array(64)], 'other.mp4', { type: 'video/mp4' }));
    document.querySelector('[data-tool]')!.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }));
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(tool(page)).toHaveAttribute('data-state', 'working');
  await expect(el(page, 'fileName')).toHaveText('h264-aac-360p.mp4');

  await encoder(page, { slowMs: 0 });
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  expect((await states(page)).filter((s) => s === 'working')).toHaveLength(1);
  expect((await download(page, testInfo)).name).toBe('h264-aac-360p-compressed.mp4');
  expect(log.pageErrors).toEqual([]);
});

test.describe('unusual file names are shown as they are and give a sensible download name', () => {
  const cases = [
    { name: 'my holiday clip.final.v2.mp4', saved: 'my holiday clip.final.v2-compressed.mp4' },
    { name: 'Vidéo de l’été 日本語 🎬.mp4', saved: 'Vidéo de l’été 日本語 🎬-compressed.mp4' },
    { name: 'SHOUTING.MP4', saved: 'SHOUTING-compressed.mp4' },
    { name: '.mp4', saved: 'video-compressed.mp4' },
    // WebM inside, MP4 outside: a file is read by what it holds, not by its name.
    { name: 'really-webm.mp4', from: 'vp9-opus.webm', saved: 'really-webm-compressed.mp4' },
  ];
  for (const c of cases) {
    test(JSON.stringify(c.name), async ({ page }, testInfo) => {
      const log = await watch(page);
      await openTool(page);
      await pick(page, { name: c.name, mimeType: 'video/mp4', buffer: await readFile(fixture(c.from ?? 'no-audio.mp4')) });
      await expect(el(page, 'fileName')).toHaveText(c.name);
      await waitReady(page);
      await compress(page);
      await expect(el(page, 'download')).toHaveAttribute('download', c.saved);
      const out = await download(page, testInfo);
      expect(out.name).toBe(c.saved);
      expect((await probe(out.path)).video?.codec).toBe('avc');
      expect(log.pageErrors).toEqual([]);
    });
  }
});

test('a video over 1 GB is taken, with a warning to keep the tab open', async ({ page }) => {
  // A real 3 GB file would slow every run down, so the page is told this one is that big.
  await page.addInitScript(() => {
    const size = Object.getOwnPropertyDescriptor(Blob.prototype, 'size')!.get!;
    Object.defineProperty(Blob.prototype, 'size', {
      get(this: Blob) {
        return (this as File).name === 'huge.mp4' ? 3 * 1024 ** 3 : size.call(this);
      },
    });
  });
  // Holding back the video library keeps the page on the file it was given, so the warning can be read.
  await page.route('**/_astro/engine.*.js', () => {});
  await watch(page);
  await openTool(page);
  const video = await readFile(fixture('no-audio.mp4'));

  await pick(page, { name: 'small.mp4', mimeType: 'video/mp4', buffer: video });
  await expect(el(page, 'fileName')).toHaveText('small.mp4');
  await expect(el(page, 'fileWarning')).toBeHidden();

  await page.getByRole('button', { name: 'Change video' }).click();
  await pick(page, { name: 'huge.mp4', mimeType: 'video/mp4', buffer: video });
  await expect(el(page, 'fileName')).toHaveText('huge.mp4');
  await expect(el(page, 'fileWarning')).toBeVisible();
  await expect(el(page, 'fileWarning')).toHaveText('This is a large file, so it can take a while. Keep this tab open until it finishes.');
  await expect(el(page, 'fileMeta')).toHaveText('3.00 GB');
  await expect(page.getByRole('button', { name: 'Compress video' })).toBeDisabled();
});

test('after "That doesn\'t look like a video", the same file can be chosen again', async ({ page }) => {
  const log = await watch(page);
  await openTool(page);
  const notes = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('words') };
  await pick(page, notes);
  await expect(el(page, 'errorMessage')).toHaveText(NOT_VIDEO);
  // A browser only reports a choice that differs from the last one, so the picker must be emptied,
  // or choosing the same file again would do nothing at all.
  await expect(el(page, 'input')).toHaveValue('');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await pick(page, notes);
  await expect(el(page, 'errorMessage')).toHaveText(NOT_VIDEO);
  expect(log.pageErrors).toEqual([]);
});

test('a browser without WebCodecs keeps saying so, even after "Choose another video"', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as Partial<typeof window>).VideoEncoder;
    delete (window as Partial<typeof window>).VideoDecoder;
  });
  const log = await watch(page);
  await page.goto('/');
  await expect(el(page, 'errorMessage')).toHaveText(NO_SUPPORT);
  await page.getByRole('button', { name: 'Choose another video' }).click();
  await pick(page, fixture('no-audio.mp4'));
  // Not "This file couldn't be read", which would blame a perfectly good video.
  await expect(tool(page)).toHaveAttribute('data-state', 'error');
  await expect(el(page, 'errorMessage')).toHaveText(NO_SUPPORT);
  expect(log.pageErrors).toEqual([]);
});

test.describe('keeping the screen awake', () => {
  /** A stand-in Wake Lock whose lock arrives after `__lockDelay` ms, as it can on a slow phone. */
  async function fakeWakeLock(page: Page) {
    await page.addInitScript(() => {
      const w = window as unknown as { __locks: { released: boolean }[]; __lockDelay: number };
      w.__locks = [];
      w.__lockDelay = 0;
      Object.defineProperty(navigator, 'wakeLock', {
        configurable: true,
        value: {
          request: () =>
            new Promise((resolve) =>
              setTimeout(() => {
                const lock = {
                  released: false,
                  release() {
                    lock.released = true;
                    return Promise.resolve();
                  },
                };
                w.__locks.push(lock);
                resolve(lock);
              }, w.__lockDelay),
            ),
        },
      });
    });
  }
  const locks = (page: Page) => page.evaluate(() => (window as unknown as { __locks: { released: boolean }[] }).__locks);

  test('holds the screen on while a job runs, and lets go when it ends', async ({ page }) => {
    await fakeWakeLock(page);
    await hookEncoder(page);
    await watch(page);
    await openTool(page);
    await pick(page, fixture('h264-aac-360p.mp4'));
    await waitReady(page);
    await encoder(page, { slowMs: 30 });
    await page.getByRole('button', { name: 'Compress video' }).click();
    await expect(tool(page)).toHaveAttribute('data-state', 'working');
    await expect.poll(() => locks(page)).toEqual([{ released: false }]);
    await encoder(page, { slowMs: 0 });
    await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
    await expect.poll(() => locks(page)).toEqual([{ released: true }]);
  });

  test('lets go of a lock that only arrives after the job has already failed', async ({ page }) => {
    await fakeWakeLock(page);
    await hookEncoder(page);
    await watch(page);
    await openTool(page);
    await pick(page, fixture('no-audio.mp4'));
    await waitReady(page);
    await page.evaluate(() => ((window as unknown as { __lockDelay: number }).__lockDelay = 4000));
    await encoder(page, { fail: true });
    await page.getByRole('button', { name: 'Compress video' }).click();
    await expect(tool(page)).toHaveAttribute('data-state', 'error');
    expect(await locks(page)).toEqual([]); // the job failed before the lock came
    await expect.poll(() => locks(page), { timeout: 10_000 }).toHaveLength(1);
    await expect.poll(() => locks(page)).toEqual([{ released: true }]);
  });

  test('a job still finishes in a browser without Wake Lock or idle callbacks', async ({ page }, testInfo) => {
    await page.addInitScript(() => {
      delete (Navigator.prototype as { wakeLock?: unknown }).wakeLock;
      delete (window as Partial<typeof window>).requestIdleCallback;
    });
    const log = await watch(page);
    await openTool(page);
    await pick(page, fixture('no-audio.mp4'));
    await waitReady(page);
    await compress(page);
    expect((await probe((await download(page, testInfo)).path)).video?.codec).toBe('avc');
    expect(log.pageErrors).toEqual([]);
  });
});

test('a video never leaves the device, and nothing about it is stored', async ({ page }, testInfo) => {
  const log = await watch(page);
  await openTool(page);
  // The video library loads by itself once the page is idle. After that, nothing else should load.
  await expect.poll(() => log.requests.some((url) => /\/_astro\/engine\./.test(url))).toBe(true);
  await page.waitForLoadState('networkidle');
  const before = log.requests.length;

  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);
  await compress(page);
  await download(page, testInfo);

  const after = log.requests.slice(before).filter((url) => !url.startsWith('blob:') && !url.endsWith('/favicon.svg'));
  expect(after).toEqual([]);
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
  const stored = await page.evaluate(async () => ({
    localStorage: Object.keys(localStorage),
    sessionStorage: Object.keys(sessionStorage),
    databases: (await indexedDB.databases()).map((db) => db.name),
    caches: await caches.keys(),
    serviceWorkers: (await navigator.serviceWorker.getRegistrations()).length,
    cookies: document.cookie,
  }));
  expect(stored).toEqual({ localStorage: [], sessionStorage: [], databases: [], caches: [], serviceWorkers: 0, cookies: '' });
});
