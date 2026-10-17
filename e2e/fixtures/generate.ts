/**
 * Makes the small test videos in this folder. They are committed, so this only needs to run when a
 * fixture changes:  node e2e/fixtures/generate.ts [name filter]
 *
 * The clips are drawn on a canvas (moving shapes over seeded noise, so encoders have real work to
 * do) and encoded with Mediabunny in the installed Chrome, which has the H.264 and AAC encoders.
 */
import { chromium } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type * as Mediabunny from 'mediabunny';

export interface ClipSpec {
  file: string;
  format: 'mp4' | 'mov' | 'mkv' | 'webm';
  width: number;
  height: number;
  fps: number;
  seconds: number;
  videoBps: number;
  audio: boolean;
  /** The sound's bitrate. 128 kbps when not set. */
  audioBps?: number;
  /** Stored as metadata only: the picture is drawn landscape and players turn it. */
  rotation?: 90;
  /** Frames alternate between short and long gaps instead of arriving at a steady rate. */
  variableFrameRate?: boolean;
}

export const CLIPS: ClipSpec[] = [
  { file: 'h264-aac-360p.mp4', format: 'mp4', width: 640, height: 360, fps: 30, seconds: 3, videoBps: 1_500_000, audio: true },
  { file: 'no-audio.mp4', format: 'mp4', width: 480, height: 270, fps: 30, seconds: 2, videoBps: 1_000_000, audio: false },
  { file: 'vp9-opus.webm', format: 'webm', width: 640, height: 360, fps: 30, seconds: 2, videoBps: 1_000_000, audio: true },
  { file: 'h264-aac.mkv', format: 'mkv', width: 640, height: 360, fps: 25, seconds: 2, videoBps: 1_000_000, audio: true },
  { file: 'h264-aac.mov', format: 'mov', width: 640, height: 360, fps: 30, seconds: 2, videoBps: 1_000_000, audio: true },
  { file: 'portrait-rotated.mp4', format: 'mp4', width: 640, height: 360, fps: 30, seconds: 2, videoBps: 1_000_000, audio: true, rotation: 90 },
  { file: 'vfr.mp4', format: 'mp4', width: 640, height: 360, fps: 30, seconds: 3, videoBps: 1_000_000, audio: true, variableFrameRate: true },
  { file: '1080p.mp4', format: 'mp4', width: 1920, height: 1080, fps: 30, seconds: 2, videoBps: 4_000_000, audio: true },
  // Sound already at the tool's 96 kbps, so it is copied rather than re-encoded.
  { file: 'aac-96k.mp4', format: 'mp4', width: 640, height: 360, fps: 30, seconds: 2, videoBps: 1_000_000, audio: true, audioBps: 96_000 },
  // Sharper than 1080p, so Best quality brings it down to 1080p.
  { file: '1440p.mp4', format: 'mp4', width: 2560, height: 1440, fps: 30, seconds: 1, videoBps: 4_000_000, audio: true },
];

/**
 * Runs in the page, with Mediabunny on `window.mb`. Everything it needs comes in through `spec`, since
 * it can't see this module. Returns the file as base64. The benchmark (bench/run.ts) uses it too.
 */
export async function makeClip(spec: ClipSpec): Promise<string> {
  const mb = (window as unknown as { mb: typeof Mediabunny }).mb;
  const vp9 = spec.format === 'webm';
  const format =
    spec.format === 'webm'
      ? new mb.WebMOutputFormat()
      : spec.format === 'mkv'
        ? new mb.MkvOutputFormat()
        : spec.format === 'mov'
          ? new mb.MovOutputFormat({ fastStart: 'in-memory' })
          : new mb.Mp4OutputFormat({ fastStart: 'in-memory' });
  const output = new mb.Output({ format, target: new mb.BufferTarget() });

  const { width: w, height: h } = spec;
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d')!;

  // Seeded noise, so the same clip comes out every time.
  let seed = 12345;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const noise = new OffscreenCanvas(256, 256);
  const nctx = noise.getContext('2d')!;
  const img = nctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i++) img.data[i] = i % 4 === 3 ? 255 : Math.floor(random() * 256);
  nctx.putImageData(img, 0, 0);
  const pattern = ctx.createPattern(noise, 'repeat')!;

  const video = new mb.CanvasSource(canvas, { codec: vp9 ? 'vp9' : 'avc', bitrate: spec.videoBps, bitrateMode: 'constant' });
  output.addVideoTrack(video, {
    // A declared rate snaps timestamps to its grid, which would merge the variable clip's short gaps.
    ...(spec.variableFrameRate ? {} : { frameRate: spec.fps }),
    ...(spec.rotation ? { rotation: spec.rotation } : {}),
  });
  const audio = spec.audio ? new mb.AudioBufferSource({ codec: vp9 ? 'opus' : 'aac', bitrate: spec.audioBps ?? 128_000 }) : null;
  if (audio) output.addAudioTrack(audio);
  await output.start();

  // A steady clip has a frame every 1/fps. A variable one alternates 1/60 s and 1/15 s gaps.
  const times: number[] = [];
  for (let t = 0, i = 0; t < spec.seconds - 1e-6; i++) {
    times.push(t);
    t += spec.variableFrameRate ? (i % 2 === 0 ? 1 / 60 : 1 / 15) : 1 / spec.fps;
  }
  for (const [i, t] of times.entries()) {
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, `hsl(${(i * 3) % 360} 60% 35%)`);
    gradient.addColorStop(1, `hsl(${(i * 3 + 120) % 360} 60% 55%)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = `hsl(${k * 40} 70% ${35 + k * 4}%)`;
      ctx.beginPath();
      ctx.arc(w / 2 + Math.cos(t * 2 + k) * w * 0.38, h / 2 + Math.sin(t * 2.6 + k * 1.7) * h * 0.38, (h / 12) * (1 + k / 4), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 0.25;
    ctx.translate((i * 13) % 256, (i * 7) % 256);
    ctx.fillStyle = pattern;
    ctx.fillRect(-256, -256, w + 512, h + 512);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const next = times[i + 1] ?? spec.seconds;
    await video.add(t, next - t);
  }

  if (audio) {
    // A gentle tone that rises over the clip, in one-second buffers.
    for (let s = 0; s < spec.seconds; s++) {
      const buffer = new AudioBuffer({ length: 48_000, numberOfChannels: 2, sampleRate: 48_000 });
      for (let c = 0; c < 2; c++) {
        const data = buffer.getChannelData(c);
        for (let i = 0; i < data.length; i++) data[i] = 0.2 * Math.sin((2 * Math.PI * (220 + s * 40) * i) / 48_000);
      }
      await audio.add(buffer);
    }
  }

  video.close();
  audio?.close();
  await output.finalize();
  // Base64 crosses back to Node far faster than an array of numbers, which matters for big clips.
  const bytes = new Uint8Array((output.target as Mediabunny.BufferTarget).buffer!);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function main() {
  const here = fileURLToPath(new URL('.', import.meta.url));
  const bundle = await readFile(new URL('../../node_modules/mediabunny/dist/bundles/mediabunny.min.mjs', import.meta.url));
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  // A made-up https origin, served by Playwright, so the page counts as secure and can use WebCodecs.
  await page.route('https://fixtures.test/**', (route) =>
    route.request().url().endsWith('/mediabunny.js')
      ? route.fulfill({ body: bundle, contentType: 'text/javascript' })
      : route.fulfill({
          contentType: 'text/html',
          body: `<script type="module">import * as mb from '/mediabunny.js'; window.mb = mb; document.title = 'ready';</script>`,
        }),
  );
  await page.goto('https://fixtures.test/');
  await page.waitForFunction(() => document.title === 'ready');

  // `node e2e/fixtures/generate.ts 1440p` remakes only the clips whose name contains "1440p".
  const only = process.argv[2];
  for (const spec of CLIPS.filter((clip) => !only || clip.file.includes(only))) {
    const bytes = Buffer.from(await page.evaluate(makeClip, spec), 'base64');
    await writeFile(here + spec.file, bytes);
    console.log(`${spec.file.padEnd(22)} ${(bytes.length / 1024).toFixed(0).padStart(6)} KB`);
  }
  await browser.close();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
