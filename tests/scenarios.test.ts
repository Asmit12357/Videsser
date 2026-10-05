import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';
import {
  SAVE_TO_DISK_BYTES,
  estimateOutputBytes,
  fallbackAttempts,
  planOutput,
  shouldSaveToDisk,
  type SourceInfo,
} from '../src/lib/plan';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

/** Kinds of video people bring, described by everything except length. */
const PROFILES = {
  'phone 1080p30': { width: 1920, height: 1080, fps: 30, videoBps: 16_000_000, audioBps: 256_000, hasAudio: true },
  'phone 4K60 portrait': { width: 2160, height: 3840, fps: 60, videoBps: 45_000_000, audioBps: 192_000, hasAudio: true },
  'action cam 4K30': { width: 3840, height: 2160, fps: 30, videoBps: 100_000_000, audioBps: 128_000, hasAudio: true },
  'screen recording 1440p': { width: 2560, height: 1440, fps: 30, videoBps: 4_000_000, audioBps: null, hasAudio: false },
  'web clip 720p': { width: 1280, height: 720, fps: 25, videoBps: 2_000_000, audioBps: 128_000, hasAudio: true },
  // Real files measure to fractions of a bit per second, which only shows for audio under 96 kbps.
  'chat app clip 720p': { width: 1280, height: 720, fps: 30, videoBps: 1_200_000, audioBps: 64_321.7, hasAudio: true },
} satisfies Record<string, Omit<SourceInfo, 'durationSec'>>;

const SIZES = { '10 MB': 10 * MB, '170 MB': 170 * MB, '1 GB': GB, '4 GB': 4 * GB };

/** A source of `bytes` in the given profile: the length is whatever that bitrate fills. */
function source(profile: keyof typeof PROFILES, bytes: number): SourceInfo {
  const p = PROFILES[profile];
  return { ...p, durationSec: (bytes * 8) / (p.videoBps + (p.audioBps ?? 0)) };
}

const s = (over: Partial<CompressSettings> = {}): CompressSettings => ({ ...DEFAULT_SETTINGS, ...over });

/** The modes someone can pick. Target mode is filled in per file, at half its size. */
const MODES: Record<string, (bytes: number) => CompressSettings> = {
  'smallest file': () => s({ preset: 'small' }),
  balanced: () => s(),
  'best quality': () => s({ preset: 'high' }),
  'balanced at 1080p': () => s({ resolution: '1080' }),
  'balanced at 720p': () => s({ resolution: '720' }),
  'smallest at 360p': () => s({ preset: 'small', resolution: '360' }),
  'H.265 balanced': () => s({ codec: 'h265' }),
  'custom quality 18': () => s({ crf: 18 }),
  'capped at 24 fps': () => s({ fps: 24 }),
  'sound removed': () => s({ muteAudio: true }),
  'target half the size': (bytes) => s({ mode: 'target', targetBytes: Math.floor(bytes / 2) }),
  'target half, 720p, muted': (bytes) =>
    s({ mode: 'target', targetBytes: Math.floor(bytes / 2), resolution: '720', muteAudio: true }),
};

const scenarios = Object.entries(SIZES).flatMap(([sizeName, bytes]) =>
  Object.keys(PROFILES).flatMap((profile) =>
    Object.entries(MODES).map(([modeName, make]) => ({
      name: `${sizeName} ${profile}, ${modeName}`,
      bytes,
      src: source(profile as keyof typeof PROFILES, bytes),
      settings: make(bytes),
    })),
  ),
);

describe.each(scenarios)('$name', ({ bytes, src, settings }) => {
  const plan = planOutput(settings, src);
  const estimate = estimateOutputBytes(plan, src.durationSec);

  it('gives the encoder even sizes no bigger than the original', () => {
    expect(plan.width % 2).toBe(0);
    expect(plan.height % 2).toBe(0);
    expect(plan.width).toBeLessThanOrEqual(src.width);
    expect(plan.height).toBeLessThanOrEqual(src.height);
    if (settings.resolution !== 'original') {
      expect(Math.min(plan.width, plan.height)).toBeLessThanOrEqual(Number(settings.resolution));
    }
  });

  it('asks the encoder for whole numbers of bits per second', () => {
    expect(Number.isInteger(plan.videoBps)).toBe(true);
    if (plan.audioBps !== null) expect(Number.isInteger(plan.audioBps)).toBe(true);
  });

  it('keeps the shape of the picture', () => {
    expect(plan.width / plan.height).toBeCloseTo(src.width / src.height, 1);
  });

  it('comes out smaller than the original', () => {
    expect(estimate).toBeLessThan(bytes);
  });

  if (settings.mode === 'target') {
    it('lands at or under the size asked for', () => {
      expect(estimate).toBeLessThanOrEqual(settings.targetBytes);
    });
  }

  it('drops the sound only when asked to, or when there is none', () => {
    expect(plan.audioBps === null).toBe(settings.muteAudio || !src.hasAudio);
  });

  it('never raises the frame rate, and uses the cap when it is below the original', () => {
    if (plan.frameRate !== null) expect(plan.frameRate).toBeLessThanOrEqual(src.fps);
    if (settings.fps && settings.fps < src.fps) expect(plan.frameRate).toBe(settings.fps);
  });

  it('writes to disk exactly when the result would be too big to hold in memory', () => {
    expect(shouldSaveToDisk(settings, src)).toBe(estimate >= SAVE_TO_DISK_BYTES);
  });

  it('has a last resort that is software H.264 at 720p or smaller', () => {
    const attempts = fallbackAttempts(settings, src);
    const last = attempts.at(-1)!;
    const lastPlan = planOutput(last.settings, src);
    expect(attempts[0]).toEqual({ hardware: 'no-preference', settings, notes: [] });
    expect(last.hardware).toBe('prefer-software');
    expect(last.settings.codec).toBe('h264');
    expect(Math.min(lastPlan.width, lastPlan.height)).toBeLessThanOrEqual(720);
    attempts.forEach((attempt, index) => expect(attempt.notes).toHaveLength(index));
  });

  it('never makes a retry bigger or sharper than the attempt before it', () => {
    const sides = fallbackAttempts(settings, src).map((a) => {
      const p = planOutput(a.settings, src);
      return Math.min(p.width, p.height);
    });
    sides.slice(1).forEach((side, index) => expect(side).toBeLessThanOrEqual(sides[index]));
  });
});

describe('save-to-disk decisions people will actually hit', () => {
  it('never needs the disk for a 170 MB file, whatever the mode', () => {
    for (const profile of Object.keys(PROFILES) as (keyof typeof PROFILES)[]) {
      for (const make of Object.values(MODES)) {
        expect(shouldSaveToDisk(make(170 * MB), source(profile, 170 * MB))).toBe(false);
      }
    }
  });

  it('saves a 4 GB 4K file at best quality straight to disk', () => {
    expect(shouldSaveToDisk(s({ preset: 'high' }), source('action cam 4K30', 4 * GB))).toBe(true);
    expect(shouldSaveToDisk(s({ preset: 'high' }), source('phone 4K60 portrait', 4 * GB))).toBe(true);
  });

  it('keeps a 4 GB file in memory once it is shrunk to 360p', () => {
    const settings = s({ preset: 'small', resolution: '360' });
    expect(shouldSaveToDisk(settings, source('action cam 4K30', 4 * GB))).toBe(false);
    expect(shouldSaveToDisk(settings, source('phone 4K60 portrait', 4 * GB))).toBe(false);
  });

  it('saves to disk when a large target size is asked for', () => {
    const settings = s({ mode: 'target', targetBytes: 2 * GB });
    expect(shouldSaveToDisk(settings, source('action cam 4K30', 4 * GB))).toBe(true);
  });
});
