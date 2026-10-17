import { expect, test } from '@playwright/test';
import { stat } from 'node:fs/promises';
import { probe } from './media';
import {
  choose,
  compress,
  decodeResult,
  download,
  expectHonestResult,
  expectSameFile,
  fixture,
  openTool,
  pick,
  waitReady,
  watch,
  type Options,
} from './helpers';

interface Case {
  file: string;
  options: Options;
  /** What the downloaded MP4 must contain. */
  width: number;
  height: number;
  audio: boolean;
  seconds: number;
}

// Each source format and odd input the tool accepts, through to a checked MP4 file.
const CASES: Case[] = [
  { file: 'vp9-opus.webm', options: {}, width: 640, height: 360, audio: true, seconds: 2 },
  { file: 'h264-aac.mkv', options: {}, width: 640, height: 360, audio: true, seconds: 2 },
  { file: 'h264-aac.mov', options: {}, width: 640, height: 360, audio: true, seconds: 2 },
  // Portrait phone clips store the turn in metadata. The result must still play upright.
  { file: 'portrait-rotated.mp4', options: {}, width: 360, height: 640, audio: true, seconds: 2 },
  // Frames arrive at uneven gaps. Timing (and so the length) must survive.
  { file: 'vfr.mp4', options: {}, width: 640, height: 360, audio: true, seconds: 3 },
  // For speed, most video is made 360p, and Smallest file 240p.
  { file: '1080p.mp4', options: {}, width: 640, height: 360, audio: true, seconds: 2 },
  { file: '1080p.mp4', options: { preset: 'Smallest file', mute: true }, width: 426, height: 240, audio: false, seconds: 2 },
  // Sound already at 96 kbps or less is copied as it is, and must still play.
  { file: 'aac-96k.mp4', options: {}, width: 640, height: 360, audio: true, seconds: 2 },
  // Best quality keeps detail, up to 1080p.
  { file: '1440p.mp4', options: { preset: 'Best quality' }, width: 1920, height: 1080, audio: true, seconds: 1 },
];

for (const c of CASES) {
  test(`${c.file} ${JSON.stringify(c.options)} makes a valid MP4`, async ({ page }, testInfo) => {
    const log = await watch(page);
    await openTool(page);
    const source = fixture(c.file);
    const before = await probe(source);
    await pick(page, source);
    await waitReady(page);
    await choose(page, c.options);
    await compress(page);

    const out = await download(page, testInfo);
    await expectHonestResult(page, (await stat(source)).size, out.bytes);
    const info = await probe(out.path);
    expect(info.container).toBe('MP4');
    expect(info.video).toMatchObject({ codec: 'avc', displayWidth: c.width, displayHeight: c.height });
    expect(Math.abs(info.durationSec - before.durationSec)).toBeLessThan(0.25);
    if (c.audio) expect(info.audio).toMatchObject({ codec: 'aac', channels: 2 });
    else expect(info.audio).toBeNull();
    // Frame timing: the result keeps every frame of a source at an ordinary frame rate.
    expect(info.video!.frames).toBe(before.video!.frames);

    const decoded = await decodeResult(page);
    await expectSameFile(decoded, out.path);
    expect(decoded.frames).toBe(info.video!.frames);
    expect(decoded.lastSec).toBeGreaterThan(c.seconds - 0.25);
    if (c.audio) expect(decoded.audioSamples).toBeGreaterThan(48_000 * (c.seconds - 0.25));

    expect(log.pageErrors).toEqual([]);
    expect(log.consoleErrors).toEqual([]);
  });
}
