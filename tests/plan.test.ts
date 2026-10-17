import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';
import { minTargetBytes } from '../src/lib/settings';
import {
  SAVE_TO_DISK_BYTES,
  estimateOutputBytes,
  planOutput,
  targetProblem,
  type SourceInfo,
} from '../src/lib/plan';

describe('targetProblem', () => {
  const MB = 1024 ** 2;
  const clip: SourceInfo = { ...DEFAULT_SOURCE(), durationSec: 60 };
  const silent: SourceInfo = { ...clip, hasAudio: false, audioBps: null };

  it('accepts a sensible size', () => {
    expect(targetProblem(10 * MB, 50 * MB, clip, false)).toBeNull();
  });

  it('asks for a size above zero', () => {
    expect(targetProblem(null, 50 * MB, clip, false)).toBe('Enter a size greater than zero.');
  });

  it('refuses a size that is not smaller than the original', () => {
    expect(targetProblem(50 * MB, 50 * MB, clip, false)).toBe(
      "That's not smaller than the original (50.0 MB). Choose a smaller size.",
    );
  });

  it('refuses a size too small to hold the video and its sound', () => {
    expect(targetProblem(1 * MB, 50 * MB, clip, false)).toBe('Too small for a 1:00 video. Try at least 1.4 MB.');
  });

  it('allows smaller sizes for a video that has no sound to begin with', () => {
    expect(targetProblem(1 * MB, 50 * MB, silent, false)).toBeNull();
  });

  it('allows smaller sizes when the sound is being removed', () => {
    expect(targetProblem(1 * MB, 50 * MB, clip, true)).toBeNull();
  });
});

function DEFAULT_SOURCE(): SourceInfo {
  return { bytes: 60 * 1024 ** 2, durationSec: 60, width: 1920, height: 1080, fps: 30, videoBps: 8_000_000, audioBps: 128_000, hasAudio: true };
}

const base: CompressSettings = { ...DEFAULT_SETTINGS };
const uhd: SourceInfo = {
  bytes: 300 * 1024 ** 2,
  durationSec: 60,
  width: 3840,
  height: 2160,
  fps: 30,
  videoBps: 40_000_000,
  audioBps: 192_000,
  hasAudio: true,
};
const hd: SourceInfo = { ...uhd, width: 1920, height: 1080, bytes: 60 * 1024 ** 2, videoBps: 8_000_000 };

describe('the automatic size', () => {
  const MB = 1024 ** 2;
  const plan = (over: Partial<CompressSettings>, src: SourceInfo = hd) => planOutput({ ...base, ...over }, src);
  const size = (p: { width: number; height: number }) => [p.width, p.height];

  it('makes most videos 360p', () => {
    expect(size(plan({}))).toEqual([640, 360]);
    expect(size(plan({}, uhd))).toEqual([640, 360]);
  });

  it('keeps portrait video upright, with the short side at 360', () => {
    expect(size(plan({}, { ...hd, width: 1080, height: 1920 }))).toEqual([360, 640]);
  });

  it('never enlarges a video that is already small', () => {
    expect(size(plan({}, { ...hd, width: 480, height: 270 }))).toEqual([480, 270]);
  });

  it('makes files over 500 MB, or longer than 10 minutes, 240p', () => {
    expect(size(plan({}, { ...hd, bytes: 501 * MB }))).toEqual([426, 240]);
    expect(size(plan({}, { ...hd, durationSec: 601 }))).toEqual([426, 240]);
    expect(size(plan({}, { ...hd, bytes: 499 * MB, durationSec: 599 }))).toEqual([640, 360]);
  });

  it('makes Smallest file 240p', () => {
    expect(size(plan({ preset: 'small' }))).toEqual([426, 240]);
  });

  it('keeps Best quality sharp: up to 1080p, at the original frame rate', () => {
    expect(size(plan({ preset: 'high' }, uhd))).toEqual([1920, 1080]);
    expect(size(plan({ preset: 'high' }, { ...hd, width: 1280, height: 720 }))).toEqual([1280, 720]);
    expect(plan({ preset: 'high' }, { ...hd, fps: 60 }).frameRate).toBe(60);
  });

  it('brings fast video down to 30 fps, which halves the frames to encode', () => {
    expect(plan({}, { ...hd, fps: 60 }).frameRate).toBe(30);
    expect(plan({}, { ...hd, fps: 30 }).frameRate).toBeNull();
  });

  it('lets a frame rate the person picked win', () => {
    expect(plan({ fps: 24 }, { ...hd, fps: 60 }).frameRate).toBe(24);
  });

  it('uses an exact size when one is given, which the benchmark compares against', () => {
    expect(size(plan({ resolution: 'original' }, uhd))).toEqual([3840, 2160]);
    expect(size(plan({ resolution: '720' }, uhd))).toEqual([1280, 720]);
  });

  describe('for a size target', () => {
    const target = (targetBytes: number, src: SourceInfo = hd) => plan({ mode: 'target', targetBytes }, src);
    const bitsPerPixel = (p: ReturnType<typeof target>) => p.videoBps / (p.width * p.height * 30);

    it('stays 360p when the target leaves room', () => {
      expect(size(target(10 * MB))).toEqual([640, 360]);
    });

    it('makes the picture smaller when the target is tight, so it lands under in one pass', () => {
      // About 160 kbps of video over a minute: too thin for 360p, enough for 240p.
      expect(size(target(2 * MB))).toEqual([426, 240]);
      expect(bitsPerPixel(target(2 * MB))).toBeGreaterThanOrEqual(0.04);
    });

    it('goes down to 144p for the tightest targets', () => {
      const tightest = minTargetBytes(hd.durationSec, false);
      expect(size(target(tightest))).toEqual([256, 144]);
      expect(bitsPerPixel(target(tightest))).toBeGreaterThanOrEqual(0.04);
    });

    it('starts from 240p for a big file', () => {
      expect(size(target(10 * MB, { ...hd, bytes: 600 * MB }))).toEqual([426, 240]);
    });
  });
});

describe('estimateOutputBytes', () => {
  it('adds video and audio over the whole duration', () => {
    const plan = { width: 1280, height: 720, frameRate: null, videoBps: 8_000_000, audioBps: 96_000 };
    expect(estimateOutputBytes(plan, 100)).toBe(Math.round((100 * 8_096_000) / 8));
  });

  it('counts only video when the sound is removed', () => {
    const plan = { width: 1280, height: 720, frameRate: null, videoBps: 8_000_000, audioBps: null };
    expect(estimateOutputBytes(plan, 10)).toBe(10_000_000);
  });

  it('flags a long video at best quality as worth saving straight to disk', () => {
    const long: SourceInfo = { ...uhd, durationSec: 1800, videoBps: null };
    const plan = planOutput({ ...base, preset: 'high' }, long);
    expect(estimateOutputBytes(plan, long.durationSec)).toBeGreaterThan(SAVE_TO_DISK_BYTES);
  });

  it('keeps a typical 170 MB phone clip in memory', () => {
    const clip: SourceInfo = { ...hd, durationSec: 40 };
    expect(estimateOutputBytes(planOutput(base, clip), clip.durationSec)).toBeLessThan(SAVE_TO_DISK_BYTES);
  });
});
