import { expect, test, type Page } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';
import { formatBytes } from '../src/lib/format';
import { probe } from './media';
import {
  choose,
  compress,
  decodeResult,
  download,
  el,
  encoder,
  expectHonestResult,
  expectSameFile,
  fixture,
  hookEncoder,
  openTool,
  pick,
  progress,
  states,
  tool,
  waitReady,
  watch,
} from './helpers';

const ENGINE_CHUNK = /\/_astro\/engine\.[^/]+\.js$/;

test('compresses a picked video, downloads a valid smaller MP4, then does it again', async ({ page }, testInfo) => {
  const log = await watch(page);
  await openTool(page);

  // 1. Pick a file and check what the page says about it.
  const source = fixture('h264-aac-360p.mp4');
  const sourceBytes = (await stat(source)).size;
  await pick(page, source);
  await expect(el(page, 'fileName')).toHaveText('h264-aac-360p.mp4');
  await waitReady(page);
  await expect(el(page, 'fileMeta')).toHaveText(`${formatBytes(sourceBytes)}, 0:03, 640×360`);

  // 2. Choose options and compress. Nothing may leave the device while it works.
  await choose(page, { preset: 'Smallest file', fps: '24' });
  const requestsBefore = log.requests.length;
  await compress(page);
  // The browser may fetch the site icon whenever it likes. Anything else would be the page talking
  // to a server mid-job.
  const duringJob = log.requests.slice(requestsBefore).filter((url) => !url.startsWith('blob:') && !url.endsWith('/favicon.svg'));
  expect(duringJob).toEqual([]);
  expect(await states(page)).toEqual(expect.arrayContaining(['ready', 'working', 'done']));
  const steps = await progress(page);
  expect(steps.some((p) => p > 0 && p < 100)).toBe(true);

  // 3. Download it and check the real file, not the message.
  const out = await download(page, testInfo);
  expect(out.name).toBe('h264-aac-360p-compressed.mp4');
  expect(out.bytes).toBeGreaterThan(0);
  expect(out.bytes).toBeLessThan(sourceBytes);
  await expectHonestResult(page, sourceBytes, out.bytes);

  const info = await probe(out.path);
  expect(info.container).toBe('MP4');
  // Smallest file makes it 240p.
  expect(info.video).toMatchObject({ codec: 'avc', displayWidth: 426, displayHeight: 240 });
  expect(info.video!.fps).toBeLessThanOrEqual(24.5);
  expect(info.audio).toMatchObject({ codec: 'aac', channels: 2 });
  expect(info.durationSec).toBeCloseTo(3, 0.6);

  const decoded = await decodeResult(page);
  await expectSameFile(decoded, out.path);
  expect(decoded.frames).toBe(info.video!.frames);
  expect(decoded.audioSamples).toBeGreaterThan(48_000 * 2.5);

  // 4. Start over with another file (one without sound), which must work just the same.
  await page.getByRole('button', { name: 'Compress another' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
  await pick(page, fixture('no-audio.mp4'));
  await waitReady(page);
  await compress(page);
  const second = await download(page, testInfo);
  const secondInfo = await probe(second.path);
  // The settings carry over, so Smallest file makes this one 240p too.
  expect(secondInfo.video).toMatchObject({ codec: 'avc', displayWidth: 426, displayHeight: 240 });
  expect(secondInfo.audio).toBeNull();
  await expectHonestResult(page, (await stat(fixture('no-audio.mp4'))).size, second.bytes);

  // The video library is fetched once, and the page stayed clean throughout.
  expect(log.requests.filter((url) => ENGINE_CHUNK.test(url))).toHaveLength(1);
  expect(log.external).toEqual([]);
  expect(log.sent).toEqual([]);
  expect(log.failedRequests).toEqual([]);
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
});

test('accepts a video dropped on the drop zone', async ({ page }) => {
  const log = await watch(page);
  await openTool(page);
  const bytes = await readFile(fixture('no-audio.mp4'));
  const dataTransfer = await page.evaluateHandle(
    ({ data, name }) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([new Uint8Array(data)], name, { type: 'video/mp4' }));
      return transfer;
    },
    { data: [...bytes], name: 'dropped clip.mp4' },
  );
  const drop = el(page, 'drop');
  await drop.dispatchEvent('dragenter', { dataTransfer });
  await expect(drop).toHaveAttribute('data-over', 'true');
  await drop.dispatchEvent('drop', { dataTransfer });
  await expect(drop).toHaveAttribute('data-over', 'false');
  await expect(el(page, 'fileName')).toHaveText('dropped clip.mp4');
  await waitReady(page);
  expect(log.pageErrors).toEqual([]);
});

/** Where the top of the tool is, relative to the top of the window. */
const toolTop = (page: Page) => tool(page).evaluate((node) => Math.round(node.getBoundingClientRect().top));

test('the buttons that change the step bring the tool back into view', async ({ page }) => {
  await hookEncoder(page);
  await page.setViewportSize({ width: 1280, height: 500 });
  await openTool(page);
  await pick(page, fixture('h264-aac-360p.mp4'));
  await waitReady(page);

  // Scrolled so the Compress button sits at the bottom of the window and the tool's top is out of sight.
  const button = page.getByRole('button', { name: 'Compress video' });
  await button.evaluate((node) => window.scrollBy({ top: node.getBoundingClientRect().bottom - window.innerHeight + 8, behavior: 'instant' }));
  expect(await toolTop(page)).toBeLessThan(0);
  await encoder(page, { slowMs: 60 });
  await button.click();
  await expect(tool(page)).toHaveAttribute('data-state', 'working');
  await expect.poll(() => toolTop(page)).toBeGreaterThanOrEqual(0);
  expect(await toolTop(page)).toBeLessThan(40);

  // Someone reading further down while it works is left where they are when it finishes.
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await encoder(page, { slowMs: 0 });
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
  expect(await toolTop(page)).toBeLessThan(-500);

  await page.getByRole('button', { name: 'Change settings' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'ready');
  await expect.poll(() => toolTop(page)).toBeGreaterThanOrEqual(0);
});

test('aims for a file size and is honest about where it landed', async ({ page }, testInfo) => {
  await watch(page);
  await openTool(page);
  // Not the 360p clip: it is fine noise at full size, which one pass can't squeeze far.
  const source = fixture('1080p.mp4');
  await pick(page, source);
  await waitReady(page);
  await choose(page, { target: { value: '0.35', unit: 'MB' } });
  await expect(el(page, 'targetHint')).toContainText('The result can land a little under the target.');

  await compress(page);
  const out = await download(page, testInfo);
  await expectHonestResult(page, (await stat(source)).size, out.bytes);
  const target = 0.35 * 1024 * 1024;
  if (out.bytes > target) {
    // Allowed only when the page says so plainly.
    await expect(el(page, 'doneNote')).toContainText("We couldn't get this video under");
  }
  // Each video is encoded once. On this short, noisy clip that lands a few percent over;
  // real videos land under (see npm run bench).
  expect(out.bytes).toBeLessThanOrEqual(target * 1.1);
  const info = await probe(out.path);
  expect(info.video?.codec).toBe('avc');
  expect(info.durationSec).toBeCloseTo(2, 0.6);
});
