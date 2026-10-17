import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import type * as Mediabunny from 'mediabunny';
import type { resizeOnGpu } from '../src/lib/resize';
import { bundle } from './bundle';

// The GPU resizer (src/lib/resize.ts) must give the same picture as Mediabunny's own canvas resizer:
// upright, unmirrored, at the asked size. Phone video is often stored turned, so every rotation is
// checked, and so is a big shrink, which takes the mipmap path.

interface Case {
  rotation: 0 | 90 | 180 | 270;
  width: number;
  height: number;
}

const CASES: Case[] = [
  { rotation: 0, width: 640, height: 360 },
  { rotation: 90, width: 360, height: 640 },
  { rotation: 180, width: 640, height: 360 },
  { rotation: 270, width: 360, height: 640 },
  { rotation: 0, width: 256, height: 144 },
  { rotation: 90, width: 144, height: 256 },
];

let code = '';
test.beforeAll(async () => {
  code = await bundle(fileURLToPath(new URL('./resize-page.ts', import.meta.url)));
});

test('the GPU resizer matches the canvas resizer at every rotation', async ({ page }) => {
  // A made-up https origin, served by Playwright, so the page counts as secure and can use WebCodecs.
  await page.route('https://resize.test/**', (route) =>
    route.request().url().endsWith('/page.js')
      ? route.fulfill({ body: code, contentType: 'text/javascript' })
      : route.fulfill({ contentType: 'text/html', body: '<!doctype html><script type="module" src="/page.js"></script>' }),
  );
  await page.goto('https://resize.test/');
  await page.waitForFunction(() => document.title === 'ready');

  const results = await page.evaluate(async (cases) => {
    const w = window as unknown as { mb: typeof Mediabunny; resizeOnGpu: typeof resizeOnGpu };
    const { mb } = w;

    // A 1920x1080 frame with a different colour in each quarter, so any turn or mirror shows.
    const source = new OffscreenCanvas(1920, 1080);
    const ctx = source.getContext('2d')!;
    const quarters = ['#ff0000', '#00ff00', '#0000ff', '#ffff00'];
    quarters.forEach((colour, i) => {
      ctx.fillStyle = colour;
      ctx.fillRect((i % 2) * 960, Math.floor(i / 2) * 540, 960, 540);
    });

    /** The colour at the middle of each quarter of a sample, as players would show it. */
    const corners = (sample: Mediabunny.VideoSample) => {
      const canvas = new OffscreenCanvas(sample.displayWidth, sample.displayHeight);
      const c = canvas.getContext('2d')!;
      sample.draw(c, 0, 0);
      return [0.25, 0.75].flatMap((y) =>
        [0.25, 0.75].map((x) => Array.from(c.getImageData(Math.floor(x * canvas.width), Math.floor(y * canvas.height), 1, 1).data.slice(0, 3))),
      );
    };

    // Mediabunny's canvas resizer is the reference: it runs whenever the GPU one is switched off.
    let gpuOn = false;
    let usedGpu = false;
    mb.registerVideoSampleTransformer((s, d) => {
      if (!gpuOn) return null;
      const result = w.resizeOnGpu(s, d);
      usedGpu ||= result !== null;
      return result;
    });

    const out = [];
    for (const { rotation, width, height } of cases) {
      const options = { width, height, fit: 'fill' as const, alpha: 'discard' as const };
      const sample = new mb.VideoSample(new VideoFrame(source, { timestamp: 0 }), { rotation });
      gpuOn = false;
      const reference = await sample.transform(options);
      gpuOn = true;
      usedGpu = false;
      const resized = await sample.transform(options);
      out.push({
        rotation,
        size: `${resized.displayWidth}x${resized.displayHeight}`,
        usedGpu,
        reference: corners(reference),
        gpu: corners(resized),
      });
      for (const s of [reference, resized, sample]) s.close();
    }
    return out;
  }, CASES);

  for (const [i, result] of results.entries()) {
    const { width, height } = CASES[i];
    expect(result.usedGpu, `rotation ${result.rotation}`).toBe(true);
    expect(result.size).toBe(`${width}x${height}`);
    for (const [corner, colour] of result.gpu.entries()) {
      const want = result.reference[corner];
      for (let channel = 0; channel < 3; channel++) {
        expect(Math.abs(colour[channel] - want[channel]), `rotation ${result.rotation}, corner ${corner}`).toBeLessThan(12);
      }
    }
  }
});
