import { describe, expect, it } from 'vitest';
import { etaText, formatBytes, formatDuration, savedPercent, parseSizeToBytes } from '../src/lib/format';

describe('etaText', () => {
  it('stays vague for the last stretch', () => {
    expect(etaText(0)).toBe('Less than a minute left');
    expect(etaText(44)).toBe('Less than a minute left');
  });

  it('counts whole minutes, rounding up', () => {
    expect(etaText(45)).toBe('About 1 minute left');
    expect(etaText(61)).toBe('About 2 minutes left');
    expect(etaText(25 * 60)).toBe('About 25 minutes left');
    expect(etaText(89 * 60)).toBe('About 89 minutes left');
  });

  it('switches to half hours for long jobs, like a 5 GB file', () => {
    expect(etaText(90 * 60)).toBe('About 1.5 hours left');
    expect(etaText(2 * 3600)).toBe('About 2 hours left');
    expect(etaText(2 * 3600 + 20 * 60)).toBe('About 2.5 hours left');
    expect(etaText(9 * 3600)).toBe('About 9 hours left');
  });

  it('never says nonsense for odd numbers', () => {
    expect(etaText(Number.NaN)).toBe('Less than a minute left');
    expect(etaText(-5)).toBe('Less than a minute left');
    expect(etaText(Infinity)).toBe('Less than a minute left');
  });
});

describe('formatBytes', () => {
  it('formats common sizes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB');
    expect(formatBytes(1.25 * 1024 ** 3)).toBe('1.25 GB');
  });

  it('never prints negative or NaN', () => {
    expect(formatBytes(-4)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
  });
});

describe('savedPercent', () => {
  it('rounds to a whole percent', () => {
    expect(savedPercent(1000, 320)).toBe(68);
    expect(savedPercent(1000, 999)).toBe(0);
  });

  it('goes negative when the output is bigger', () => {
    expect(savedPercent(1000, 1200)).toBe(-20);
  });

  it('is safe for an empty original', () => {
    expect(savedPercent(0, 0)).toBe(0);
  });
});

describe('formatDuration', () => {
  it('formats m:ss and h:mm:ss', () => {
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(125)).toBe('2:05');
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});

describe('parseSizeToBytes', () => {
  it('reads megabytes', () => {
    expect(parseSizeToBytes(8, 'MB')).toBe(8 * 1024 * 1024);
    expect(parseSizeToBytes(1.5, 'GB')).toBe(1.5 * 1024 ** 3);
  });

  it('rejects junk', () => {
    expect(parseSizeToBytes(Number.NaN, 'MB')).toBeNull();
    expect(parseSizeToBytes(-1, 'MB')).toBeNull();
    expect(parseSizeToBytes(0, 'MB')).toBeNull();
  });
});
