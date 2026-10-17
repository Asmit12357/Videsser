/**
 * Measures compression speed with the real engine in the installed Chrome:
 *
 *   npm run bench                 every clip
 *   npm run bench -- 1080p        only clips whose name contains "1080p"
 *
 * The clips are made on first run and kept in bench/clips. Each run's numbers go to bench/last.json,
 * and the next run shows them alongside its own, so a change can be compared before and after.
 */
import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { bundle } from '../e2e/bundle.ts';
import { makeClip, type ClipSpec } from '../e2e/fixtures/generate.ts';
import type { BenchResult, BenchSettings, StageResult } from './page.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const clipsDir = `${here}clips/`;
const lastFile = `${here}last.json`;

/** Longer and heavier than the test fixtures, shaped like what people compress: phone video, 4K, a screen recording. */
const CLIPS: ClipSpec[] = [
  { file: 'phone-1080p.mp4', format: 'mp4', width: 1920, height: 1080, fps: 30, seconds: 20, videoBps: 12_000_000, audio: true },
  { file: 'phone-1080p60.mp4', format: 'mp4', width: 1920, height: 1080, fps: 60, seconds: 10, videoBps: 16_000_000, audio: true },
  { file: 'uhd-2160p.mp4', format: 'mp4', width: 3840, height: 2160, fps: 30, seconds: 6, videoBps: 40_000_000, audio: true },
  { file: 'screen-720p.mp4', format: 'mp4', width: 1280, height: 720, fps: 30, seconds: 40, videoBps: 3_000_000, audio: true },
];

const RUNS: { label: string; settings: BenchSettings }[] = [
  { label: 'Balanced', settings: {} },
  // What the tool did before it picked the size itself, to compare against.
  { label: 'Balanced, original size', settings: { resolution: 'original' } },
  { label: 'Best quality', settings: { preset: 'high' } },
  { label: 'Size 25%', settings: { mode: 'target', targetShare: 0.25 } },
];

interface Row {
  clip: string;
  run: string;
  seconds: number;
  before?: number;
  speed: string;
  size: string;
}

const mb = (bytes: number) => (bytes / 1024 ** 2).toFixed(1);

async function main() {
  // `--repeat=N` runs each compression N times and keeps the fastest, which evens out a busy computer.
  const args = process.argv.slice(2);
  const repeat = Number(args.find((arg) => arg.startsWith('--repeat='))?.slice(9) ?? 1);
  const only = args.find((arg) => !arg.startsWith('--'));
  const clips = CLIPS.filter((clip) => !only || clip.file.includes(only));
  const previous: Row[] = existsSync(lastFile) ? JSON.parse(await readFile(lastFile, 'utf8')).rows : [];
  const code = await bundle(`${here}page.ts`);
  await mkdir(clipsDir, { recursive: true });

  // Not headless: headless Chrome may skip the graphics chip's video encoder, which visitors do get.
  const browser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2400,0'] });
  const page = await browser.newPage();
  // A made-up https origin, served by Playwright, so the page counts as secure and can use WebCodecs.
  await page.route('https://bench.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/page.js') return route.fulfill({ body: code, contentType: 'text/javascript' });
    if (path.startsWith('/clips/')) return route.fulfill({ body: await readFile(clipsDir + path.slice(7)), contentType: 'video/mp4' });
    return route.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="module" src="/page.js"></script>' });
  });
  await page.goto('https://bench.test/');
  await page.waitForFunction(() => document.title === 'ready');

  for (const spec of clips) {
    if (existsSync(clipsDir + spec.file)) continue;
    console.log(`Making ${spec.file} (first run only)…`);
    await writeFile(clipsDir + spec.file, Buffer.from(await page.evaluate(makeClip, spec), 'base64'));
  }

  const rows: Row[] = [];
  const stages: Record<string, unknown>[] = [];
  for (const spec of clips) {
    const shortSide = Math.min(spec.width, spec.height);
    for (const run of RUNS) {
      let result: BenchResult | null = null;
      for (let i = 0; i < repeat; i++) {
        const attempt = await page.evaluate(
          ([name, settings]) => (window as unknown as { bench: (n: string, s: BenchSettings) => Promise<BenchResult> }).bench(name, settings),
          [spec.file, run.settings] as const,
        );
        if (!result || attempt.ms < result.ms) result = attempt;
      }
      if (!result) continue;
      const before = previous.find((row) => row.clip === spec.file && row.run === run.label)?.seconds;
      rows.push({
        clip: spec.file,
        run: run.label,
        seconds: Math.round(result.ms / 100) / 10,
        ...(before !== undefined ? { before } : {}),
        speed: `${result.speed.toFixed(2)}x`,
        size: `${mb(result.inBytes)} -> ${mb(result.outBytes)} MB`,
      });
      console.log(`${spec.file} · ${run.label}: ${(result.ms / 1000).toFixed(1)} s`);
    }
    for (const resize of shortSide > 360 ? [null, 360] : [null]) {
      const result = await page.evaluate(
        ([name, side]) => (window as unknown as { stage: (n: string, s: number | null) => Promise<StageResult> }).stage(name, side),
        [spec.file, resize] as const,
      );
      stages.push({ clip: spec.file, work: resize ? `decode + resize to ${resize}p` : 'decode only', fps: Math.round(result.fps), frames: result.frames });
    }
  }
  const machine = await page.evaluate(() => ({ userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency }));
  await browser.close();

  console.table(rows);
  console.table(stages);
  await writeFile(lastFile, JSON.stringify({ when: new Date().toISOString(), machine, rows, stages }, null, 2));
}

await main();
