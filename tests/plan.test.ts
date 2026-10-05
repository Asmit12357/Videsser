import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';
import { minTargetBytes } from '../src/lib/settings';
import {
  SAVE_TO_DISK_BYTES,
  estimateOutputBytes,
  fallbackAttempts,
  planOutput,
  retryForTarget,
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
  return { durationSec: 60, width: 1920, height: 1080, fps: 30, videoBps: 8_000_000, audioBps: 128_000, hasAudio: true };
}

const base: CompressSettings = { ...DEFAULT_SETTINGS };
const uhd: SourceInfo = {
  durationSec: 60,
  width: 3840,
  height: 2160,
  fps: 30,
  videoBps: 40_000_000,
  audioBps: 192_000,
  hasAudio: true,
};
const hd: SourceInfo = { ...uhd, width: 1920, height: 1080 };

describe('fallbackAttempts', () => {
  it('starts with the person\'s own settings and the default encoder', () => {
    const [first] = fallbackAttempts(base, uhd);
    expect(first.hardware).toBe('no-preference');
    expect(first.settings).toEqual(base);
    expect(first.notes).toEqual([]);
  });

  it('steps down through software, 1080p and 720p for 4K video', () => {
    const attempts = fallbackAttempts(base, uhd);
    expect(attempts.map((a) => [a.hardware, a.settings.resolution])).toEqual([
      ['no-preference', 'original'],
      ['prefer-software', 'original'],
      ['prefer-software', '1080'],
      ['prefer-software', '720'],
    ]);
  });

  it('keeps notes growing so the person is told everything that changed', () => {
    const attempts = fallbackAttempts(base, uhd);
    expect(attempts.map((a) => a.notes.length)).toEqual([0, 1, 2, 3]);
  });

  it('skips sizes the video is already at or below', () => {
    const attempts = fallbackAttempts(base, hd);
    expect(attempts.map((a) => a.settings.resolution)).toEqual(['original', 'original', '720']);
  });

  it('respects a size the person already chose', () => {
    const attempts = fallbackAttempts({ ...base, resolution: '720' }, uhd);
    expect(attempts.map((a) => a.settings.resolution)).toEqual(['720', '720']);
  });

  it('falls back from H.265 to H.264 once software encoding has been tried', () => {
    const attempts = fallbackAttempts({ ...base, codec: 'h265', resolution: '720' }, uhd);
    expect(attempts.map((a) => [a.hardware, a.settings.codec])).toEqual([
      ['no-preference', 'h265'],
      ['prefer-software', 'h265'],
      ['prefer-software', 'h264'],
    ]);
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

  it('flags a long 4K video at original quality as worth saving straight to disk', () => {
    const long: SourceInfo = { ...uhd, durationSec: 1800, videoBps: null };
    const plan = planOutput({ ...base, preset: 'high' }, long);
    expect(estimateOutputBytes(plan, long.durationSec)).toBeGreaterThan(SAVE_TO_DISK_BYTES);
  });

  it('keeps a typical 170 MB phone clip in memory', () => {
    const clip: SourceInfo = { ...hd, durationSec: 40 };
    expect(estimateOutputBytes(planOutput(base, clip), clip.durationSec)).toBeLessThan(SAVE_TO_DISK_BYTES);
  });
});

describe('retryForTarget', () => {
  const MB = 1024 ** 2;
  const wanted = 50 * MB;
  const target: CompressSettings = { ...base, mode: 'target', targetBytes: wanted };

  it('aims lower in proportion to the miss, keeping the size, when it only just missed', () => {
    const next = retryForTarget(target, hd, 54 * MB, wanted)!;
    expect(next.note).toBeNull();
    expect(next.settings.resolution).toBe('original');
    expect(next.settings.targetBytes).toBeLessThan(wanted * (50 / 54));
    expect(next.settings.targetBytes).toBeGreaterThan(wanted * (50 / 54) * 0.9);
  });

  it('steps down to the next smaller size when it missed by a lot, without also shrinking the bitrate twice', () => {
    const next = retryForTarget(target, hd, 97 * MB, wanted)!;
    expect(next.settings.resolution).toBe('720');
    expect(next.note).toBe('To get under your size, it was saved at 720p.');
    expect(next.settings.targetBytes).toBe(wanted);
  });

  it('steps a 4K video down to 1080p first', () => {
    expect(retryForTarget(target, uhd, 97 * MB, wanted)!.settings.resolution).toBe('1080');
  });

  it('steps down from the size already chosen, not from the original', () => {
    const next = retryForTarget({ ...target, resolution: '720' }, uhd, 97 * MB, wanted)!;
    expect(next.settings.resolution).toBe('480');
  });

  it('keeps aiming lower at the smallest size when there is room', () => {
    const next = retryForTarget({ ...target, resolution: '360' }, hd, 97 * MB, wanted)!;
    expect(next.settings.resolution).toBe('360');
    expect(next.settings.targetBytes).toBeLessThan(wanted);
  });

  it('never aims below the smallest size that still gives a watchable picture', () => {
    const floor = minTargetBytes(hd.durationSec, target.muteAudio);
    const next = retryForTarget({ ...target, targetBytes: floor * 1.02 }, hd, floor * 1.5, floor * 1.02)!;
    expect(next.settings.targetBytes).toBeGreaterThanOrEqual(floor);
  });

  it('gives up when nothing smaller is left to try', () => {
    const floor = minTargetBytes(hd.durationSec, target.muteAudio);
    expect(retryForTarget({ ...target, resolution: '360', targetBytes: floor }, hd, floor * 2, floor)).toBeNull();
  });

  it('has nothing to do for quality presets or when the target was met', () => {
    expect(retryForTarget(base, hd, 97 * MB, wanted)).toBeNull();
    expect(retryForTarget(target, hd, 49 * MB, wanted)).toBeNull();
  });
});
