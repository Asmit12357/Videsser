import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, minTargetBytes, planTargetBitrate, type CompressSettings } from '../src/lib/settings';
import { bitsPerPixel, fitShortSide, planOutput, type SourceInfo } from '../src/lib/plan';

// At the original size, so these tests see the bitrate and frame-rate rules on their own. The
// automatic size is tested in plan.test.ts.
const base: CompressSettings = { ...DEFAULT_SETTINGS, resolution: 'original' };
const hd: SourceInfo = {
  bytes: 100 * 1024 ** 2,
  durationSec: 100,
  width: 1920,
  height: 1080,
  fps: 30,
  videoBps: 8_000_000,
  audioBps: 192_000,
  hasAudio: true,
};

describe('planTargetBitrate', () => {
  it('splits the size budget between video and audio', () => {
    // 10 MB over 100 s = ~838 kbps total, minus 96 kbps audio, minus a safety margin.
    const plan = planTargetBitrate(10 * 1024 * 1024, 100, 96);
    expect(plan.feasible).toBe(true);
    expect(plan.videoKbps).toBeGreaterThan(500);
    expect(plan.videoKbps).toBeLessThan(838 - 96);
  });

  it('flags targets that leave no room for video', () => {
    expect(planTargetBitrate(200 * 1024, 600, 96).feasible).toBe(false);
  });

  it('gives all the budget to video when audio is muted', () => {
    const withAudio = planTargetBitrate(10 * 1024 * 1024, 100, 96);
    const muted = planTargetBitrate(10 * 1024 * 1024, 100, 0);
    expect(muted.videoKbps).toBeGreaterThan(withAudio.videoKbps);
  });
});

describe('minTargetBytes', () => {
  it('is exactly the point where planTargetBitrate stops being feasible', () => {
    const min = minTargetBytes(120, false);
    expect(planTargetBitrate(min, 120, 96).feasible).toBe(true);
    expect(planTargetBitrate(min - 2000, 120, 96).feasible).toBe(false);
  });

  it('needs less room without audio', () => {
    expect(minTargetBytes(120, true)).toBeLessThan(minTargetBytes(120, false));
  });
});

describe('fitShortSide', () => {
  it('scales landscape video down by its height', () => {
    expect(fitShortSide(1920, 1080, 720)).toEqual({ width: 1280, height: 720 });
  });

  it('uses the short side for portrait video', () => {
    expect(fitShortSide(1080, 1920, 720)).toEqual({ width: 720, height: 1280 });
  });

  it('never enlarges', () => {
    expect(fitShortSide(1280, 720, 1080)).toEqual({ width: 1280, height: 720 });
  });

  it('keeps the original when no limit is given', () => {
    expect(fitShortSide(1920, 1080, null)).toEqual({ width: 1920, height: 1080 });
  });

  it('always returns even dimensions, which video encoders require', () => {
    const { width, height } = fitShortSide(1920, 1080, 480);
    expect(width % 2).toBe(0);
    expect(height % 2).toBe(0);
    expect(height).toBe(480);
    expect(width).toBe(854);
  });

  it('rounds odd source dimensions down to even, so the original is never enlarged', () => {
    expect(fitShortSide(1281, 721, null)).toEqual({ width: 1280, height: 720 });
    expect(fitShortSide(853, 479, null)).toEqual({ width: 852, height: 478 });
  });

  it('still rounds scaled sizes to the nearest even number', () => {
    expect(fitShortSide(853, 479, 360)).toEqual({ width: 642, height: 360 });
  });
});

describe('bitsPerPixel', () => {
  it('halves for every 6 steps of CRF, like x264', () => {
    expect(bitsPerPixel(29, 'h264')).toBeCloseTo(bitsPerPixel(23, 'h264') / 2, 5);
  });

  it('needs fewer bits for H.265 at the same level', () => {
    expect(bitsPerPixel(28, 'h265')).toBeLessThan(bitsPerPixel(28, 'h264'));
  });
});

describe('planOutput (quality presets)', () => {
  it('orders the presets from smallest to best', () => {
    const small = planOutput({ ...base, preset: 'small' }, hd).videoBps;
    const balanced = planOutput({ ...base, preset: 'balanced' }, hd).videoBps;
    const high = planOutput({ ...base, preset: 'high' }, hd).videoBps;
    expect(small).toBeLessThan(balanced);
    expect(balanced).toBeLessThan(high);
  });

  it('never asks for more than the source already has', () => {
    const lean: SourceInfo = { ...hd, videoBps: 1_000_000 };
    expect(planOutput({ ...base, preset: 'high' }, lean).videoBps).toBeLessThanOrEqual(900_000);
  });

  it('uses less bitrate at a lower resolution', () => {
    const full = planOutput(base, hd).videoBps;
    const down = planOutput({ ...base, resolution: '720' }, hd);
    expect(down.height).toBe(720);
    expect(down.videoBps).toBeLessThan(full);
  });

  it('lets a manual quality level override the preset', () => {
    const manual = planOutput({ ...base, crf: 38 }, hd).videoBps;
    expect(manual).toBeLessThan(planOutput({ ...base, preset: 'small' }, hd).videoBps);
  });

  it('has a floor so the picture never collapses', () => {
    const tiny: SourceInfo = { ...hd, width: 320, height: 180, videoBps: null };
    expect(planOutput({ ...base, preset: 'small', crf: 40 }, tiny).videoBps).toBeGreaterThanOrEqual(150_000);
  });
});

describe('planOutput (frame rate and audio)', () => {
  it('caps the frame rate only when the source is faster', () => {
    expect(planOutput({ ...base, fps: 30 }, { ...hd, fps: 60 }).frameRate).toBe(30);
    expect(planOutput({ ...base, fps: 30 }, { ...hd, fps: 30 }).frameRate).toBeNull();
    expect(planOutput({ ...base, fps: 30 }, { ...hd, fps: 24 }).frameRate).toBeNull();
  });

  it('tells the encoder the real rate of fast video, which it would otherwise assume is 30', () => {
    expect(planOutput(base, { ...hd, fps: 60 }).frameRate).toBe(60);
    expect(planOutput(base, { ...hd, fps: 120 }).frameRate).toBe(120);
    expect(planOutput(base, { ...hd, fps: 60000 / 1001 }).frameRate).toBe(59.94);
  });

  it('leaves ordinary frame rates to the encoder', () => {
    for (const fps of [24, 25, 29.97, 30]) expect(planOutput(base, { ...hd, fps }).frameRate).toBeNull();
  });

  it('keeps audio at 96 kbps at most, and never above the source', () => {
    expect(planOutput(base, hd).audioBps).toBe(96_000);
    expect(planOutput(base, { ...hd, audioBps: 64_000 }).audioBps).toBe(64_000);
  });

  it('asks for a whole number of bits per second, because the encoder refuses anything else', () => {
    // The measured average of a real file is a fraction, like 33,247.8, whenever it is under 96 kbps.
    for (const measured of [32_000.4, 33_247.8, 47_999.5, 64_000.2, 95_999.9]) {
      const { audioBps } = planOutput(base, { ...hd, audioBps: measured });
      expect(Number.isInteger(audioBps)).toBe(true);
      expect(audioBps).toBeGreaterThanOrEqual(32_000);
      expect(audioBps).toBeLessThanOrEqual(96_000);
    }
  });

  it('drops audio when muted or absent', () => {
    expect(planOutput({ ...base, muteAudio: true }, hd).audioBps).toBeNull();
    expect(planOutput(base, { ...hd, hasAudio: false, audioBps: null }).audioBps).toBeNull();
  });
});

describe('planOutput (target size)', () => {
  const target: CompressSettings = { ...base, mode: 'target', targetBytes: 10 * 1024 * 1024 };

  it('spends the byte budget on video minus audio', () => {
    const plan = planOutput(target, hd);
    const totalBits = (plan.videoBps + (plan.audioBps ?? 0)) * hd.durationSec;
    expect(totalBits / 8).toBeLessThanOrEqual(10 * 1024 * 1024);
    expect(totalBits / 8).toBeGreaterThan(8 * 1024 * 1024);
  });

  it('gives video more room when muted', () => {
    expect(planOutput({ ...target, muteAudio: true }, hd).videoBps).toBeGreaterThan(planOutput(target, hd).videoBps);
  });
});
