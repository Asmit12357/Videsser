import { expect, test, type FileChooser, type Page, type TestInfo } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type * as Mediabunny from 'mediabunny';
import { formatBytes, savedPercent } from '../src/lib/format';
import { sha256 } from './media';

export const fixture = (name: string) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

const MEDIABUNNY = fileURLToPath(new URL('../node_modules/mediabunny/dist/bundles/mediabunny.min.mjs', import.meta.url));

/** What the page did that a test may want to check afterwards. */
export interface PageLog {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  /** Requests to anywhere but the site itself. Video data must never leave the device. */
  external: string[];
  /** Every request URL, in order. */
  requests: string[];
  /** Requests that carry data out (a body, or a method other than GET/HEAD). There must be none. */
  sent: string[];
}

/**
 * Starts recording before the page loads: console errors, failed and outside requests, the tool's
 * state changes, object URLs, and long main-thread tasks.
 */
export async function watch(page: Page): Promise<PageLog> {
  const log: PageLog = { consoleErrors: [], pageErrors: [], failedRequests: [], external: [], requests: [], sent: [] };
  page.on('console', (message) => {
    if (message.type() === 'error') log.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => log.pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? '';
    // A video player that is stopped mid-read (when the screen changes) aborts its local blob: read.
    // That is in-memory and harmless, unlike a real request failing.
    if (request.url().startsWith('blob:') && reason === 'net::ERR_ABORTED') return;
    log.failedRequests.push(`${request.url()} ${reason}`);
  });
  const site = new URL(test.info().project.use.baseURL!).host;
  page.on('request', (request) => {
    const url = request.url();
    log.requests.push(url);
    if (!/^(blob|data):/.test(url) && new URL(url).host !== site) log.external.push(url);
    if (!['GET', 'HEAD'].includes(request.method()) || request.postDataBuffer()) log.sent.push(`${request.method()} ${url}`);
  });
  // Serves the video library to the test's own decode check, without touching the site.
  await page.route('**/__e2e/mediabunny.js', (route) => route.fulfill({ path: MEDIABUNNY, contentType: 'text/javascript' }));
  await page.addInitScript(() => {
    const w = window as unknown as {
      __states: string[];
      __progress: number[];
      __urls: { created: number; revoked: number; live: Set<string> };
      __longTasks: number[];
    };
    w.__states = [];
    w.__progress = [];
    new MutationObserver((records) => {
      for (const r of records) {
        const value = (r.target as Element).getAttribute(r.attributeName!) ?? '';
        if (r.attributeName === 'data-state') w.__states.push(value);
        else w.__progress.push(Number(value));
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-state', 'aria-valuenow'] });

    w.__urls = { created: 0, revoked: 0, live: new Set() };
    const create = URL.createObjectURL.bind(URL);
    const revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (object: Blob | MediaSource) => {
      const url = create(object);
      w.__urls.created++;
      w.__urls.live.add(url);
      return url;
    };
    URL.revokeObjectURL = (url: string) => {
      w.__urls.revoked++;
      w.__urls.live.delete(url);
      revoke(url);
    };

    w.__longTasks = [];
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.__longTasks.push(Math.round(entry.duration));
      }).observe({ type: 'longtask', buffered: true });
    } catch {
      // Long-task timing is Chromium-only.
    }
  });
  return log;
}

/**
 * Lets a test slow the browser's video encoder down (so a job is reliably still running when the
 * test acts) or make it fail (to exercise recovery). Call before the page loads, then use `encoder`.
 */
export async function hookEncoder(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __encoder: { fail: boolean; slowMs: number } };
    w.__encoder = { fail: false, slowMs: 0 };
    const encode = VideoEncoder.prototype.encode;
    VideoEncoder.prototype.encode = function (...args: Parameters<VideoEncoder['encode']>) {
      if (w.__encoder.fail) throw new TypeError('test: encoder failure');
      const until = performance.now() + w.__encoder.slowMs;
      while (performance.now() < until) {
        // Busy-wait: encode() is synchronous, so this is the only way to stretch it.
      }
      return encode.apply(this, args);
    };
  });
}

export const encoder = (page: Page, settings: { fail?: boolean; slowMs?: number }) =>
  page.evaluate((s) => Object.assign((window as unknown as { __encoder: object }).__encoder, s), settings);

export interface EncoderConfigs {
  video: VideoEncoderConfig[];
  audio: AudioEncoderConfig[];
}

/**
 * Records every setup the page hands the browser's encoders: what the person's settings finally
 * become, after the page and the video library have worked them out. Call before the page loads.
 */
export async function recordEncoders(page: Page) {
  await page.addInitScript(() => {
    const configs: EncoderConfigs = { video: [], audio: [] };
    (window as unknown as { __configs: EncoderConfigs }).__configs = configs;
    const video = VideoEncoder.prototype.configure;
    VideoEncoder.prototype.configure = function (config) {
      configs.video.push({ ...config });
      return video.call(this, config);
    };
    const audio = AudioEncoder.prototype.configure;
    AudioEncoder.prototype.configure = function (config) {
      configs.audio.push({ ...config });
      return audio.call(this, config);
    };
  });
}

export const encoderConfigs = (page: Page) =>
  page.evaluate(() => (window as unknown as { __configs: EncoderConfigs }).__configs);

export const tool = (page: Page) => page.locator('[data-tool]');
export const el = (page: Page, name: string) => page.locator(`[data-el="${name}"]`);
export const states = (page: Page) => page.evaluate(() => (window as unknown as { __states: string[] }).__states);
export const progress = (page: Page) => page.evaluate(() => (window as unknown as { __progress: number[] }).__progress);
export const liveObjectUrls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __urls: { live: Set<string> } }).__urls.live.size);
export const longTasks = (page: Page) => page.evaluate(() => (window as unknown as { __longTasks: number[] }).__longTasks);

export async function openTool(page: Page) {
  await page.goto('/');
  await expect(tool(page)).toHaveAttribute('data-state', 'idle');
}

/** Picks files the way a person does: by clicking or tapping the box, which opens the browser's file chooser. */
export async function pick(page: Page, files: Parameters<FileChooser['setFiles']>[0]) {
  const chooser = page.waitForEvent('filechooser');
  await el(page, 'drop').click();
  await (await chooser).setFiles(files);
}

export async function waitReady(page: Page) {
  await expect(page.getByRole('button', { name: 'Compress video' })).toBeEnabled({ timeout: 30_000 });
}

export interface Options {
  preset?: 'Smallest file' | 'Balanced' | 'Best quality';
  target?: { value: string; unit?: 'MB' | 'GB' };
  fps?: '30' | '24';
  mute?: boolean;
  quality?: number;
}

/** Sets options through the controls, as a person would. */
export async function choose(page: Page, options: Options) {
  if (options.preset) await page.locator('label.tile', { hasText: options.preset }).click();
  if (options.target) {
    // Exact, since the page's own help text also says "Hit a file size".
    await page.getByText('Hit a file size', { exact: true }).click();
    await page.getByLabel('Aim for about').fill(options.target.value);
    if (options.target.unit) await page.getByLabel('Unit').selectOption(options.target.unit);
  }
  if (options.fps || options.mute || options.quality) {
    await page.getByText('More options').click();
    if (options.fps) await page.getByLabel('Frame rate').selectOption(options.fps);
    if (options.mute) await page.getByLabel('Remove the sound').check();
    if (options.quality) {
      await page.getByLabel('Set the quality myself').check();
      await page.getByLabel('Quality level').fill(String(options.quality));
    }
  }
}

export async function compress(page: Page) {
  await page.getByRole('button', { name: 'Compress video' }).click();
  await expect(tool(page)).toHaveAttribute('data-state', 'done', { timeout: 90_000 });
}

/** Saves the result through the Download link and returns where it went. */
export async function download(page: Page, testInfo: TestInfo) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: /^Download/ }).click()]);
  const path = testInfo.outputPath(file.suggestedFilename());
  await file.saveAs(path);
  return { path, name: file.suggestedFilename(), bytes: (await stat(path)).size };
}

/** The sizes and percentage on the result screen must describe the real files. */
export async function expectHonestResult(page: Page, sourceBytes: number, outputBytes: number) {
  await expect(el(page, 'sizeBefore')).toHaveText(formatBytes(sourceBytes));
  await expect(el(page, 'sizeAfter')).toHaveText(formatBytes(outputBytes));
  const saved = savedPercent(sourceBytes, outputBytes);
  await expect(el(page, 'savedBig')).toHaveText(outputBytes < sourceBytes ? `−${saved}%` : 'No savings');
}

export interface Decoded {
  frames: number;
  firstSec: number;
  lastSec: number;
  audioSamples: number;
  sha256: string;
  bytes: number;
}

/**
 * Decodes every frame and sound sample of the result the page is offering for download, using the
 * browser's own decoders, so "it plays" is checked rather than assumed.
 */
export async function decodeResult(page: Page): Promise<Decoded> {
  return page.evaluate(async (libraryUrl) => {
    const mb: typeof Mediabunny = await import(libraryUrl);
    const href = (document.querySelector('[data-el="download"]') as HTMLAnchorElement).href;
    const blob = await (await fetch(href)).blob();
    const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    const input = new mb.Input({ source: new mb.BlobSource(blob), formats: mb.ALL_FORMATS });
    try {
      let frames = 0;
      let firstSec = Infinity;
      let lastSec = 0;
      const video = await input.getPrimaryVideoTrack();
      if (video) {
        for await (const sample of new mb.VideoSampleSink(video).samples()) {
          frames++;
          firstSec = Math.min(firstSec, sample.timestamp);
          lastSec = Math.max(lastSec, sample.timestamp + sample.duration);
          sample.close();
        }
      }
      let audioSamples = 0;
      const audio = await input.getPrimaryAudioTrack();
      if (audio) {
        for await (const sample of new mb.AudioSampleSink(audio).samples()) {
          audioSamples += sample.numberOfFrames;
          sample.close();
        }
      }
      return {
        frames,
        firstSec,
        lastSec,
        audioSamples,
        sha256: [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join(''),
        bytes: blob.size,
      };
    } finally {
      input.dispose();
    }
  }, '/__e2e/mediabunny.js');
}

/** The downloaded file and the one the page decoded must be the same bytes. */
export async function expectSameFile(decoded: Decoded, downloadedPath: string) {
  expect(decoded.sha256).toBe(await sha256(downloadedPath));
}
