import { expect, test } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { probe } from './media';
import { compress, download, expectHonestResult, fixture, liveObjectUrls, longTasks, openTool, pick, tool, waitReady, watch } from './helpers';

const JOBS = 6;

test(`${JOBS} jobs in a row stay correct and don't pile up memory`, async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const log = await watch(page);
  await openTool(page);
  const cdp = await page.context().newCDPSession(page);
  const heapAfterGc = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    return (await cdp.send('Runtime.getHeapUsage')).usedSize;
  };

  const source = fixture('h264-aac-360p.mp4');
  const sourceBytes = (await stat(source)).size;
  const heap: number[] = [];
  for (let job = 1; job <= JOBS; job++) {
    // Alternate the two ways back: a new file, or new settings for the same file.
    if (job === 1 || job % 2 === 0) {
      if (job > 1) await page.getByRole('button', { name: 'Compress another' }).click();
      await pick(page, source);
      await waitReady(page);
    } else {
      await page.getByRole('button', { name: 'Change settings' }).click();
      await expect(tool(page)).toHaveAttribute('data-state', 'ready');
    }
    await compress(page);
    const out = await download(page, testInfo);
    await expectHonestResult(page, sourceBytes, out.bytes);
    expect((await probe(out.path)).video?.codec).toBe('avc');
    // Only the current file's preview and result may be held: earlier ones must be released.
    expect(await liveObjectUrls(page)).toBeLessThanOrEqual(2);
    heap.push(await heapAfterGc());
  }

  const tasks = await longTasks(page);
  const growth = heap.at(-1)! - heap[1];
  testInfo.annotations.push({
    type: 'measured',
    description: `JS heap after GC per job (MB): ${heap.map((h) => (h / 1024 ** 2).toFixed(1)).join(', ')}; longest main-thread task ${Math.max(0, ...tasks)} ms over ${tasks.length} long tasks`,
  });
  // The heap settles after the first job (the library loads then) and must not keep climbing.
  expect(growth).toBeLessThan(10 * 1024 ** 2);
  expect(log.pageErrors).toEqual([]);
  expect(log.consoleErrors).toEqual([]);
  expect(log.sent).toEqual([]);
  expect(log.external).toEqual([]);
  expect(log.requests.filter((url) => /\/_astro\/engine\./.test(url))).toHaveLength(1);
});
