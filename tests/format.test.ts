import { describe, expect, it } from 'vitest';
import { formatBytes, formatDuration, savedPercent, parseSizeToBytes } from '../src/lib/format';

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
