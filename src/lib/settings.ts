export type PresetId = 'small' | 'balanced' | 'high';
export type ResolutionId = 'original' | '1080' | '720' | '480' | '360';
export type Codec = 'h264' | 'h265';

export interface CompressSettings {
  /** "preset" aims for a quality level, "target" aims for a file size. */
  mode: 'preset' | 'target';
  preset: PresetId;
  resolution: ResolutionId;
  /** Only used when mode is "target". */
  targetBytes: number;
  codec: Codec;
  /** Advanced override for the quality level; null follows the preset. */
  crf: number | null;
  /** Advanced frame-rate cap; null keeps the source rate. */
  fps: number | null;
  muteAudio: boolean;
}

/**
 * `crf` is a quality level on the familiar x264 scale (lower looks better, +6 halves
 * the bitrate). plan.ts turns it into a bitrate for the browser's hardware encoder.
 */
export const PRESETS: Record<PresetId, { label: string; blurb: string; crf: number }> = {
  small: { label: 'Smallest file', blurb: 'Biggest savings, softer picture', crf: 33 },
  balanced: { label: 'Balanced', blurb: 'Great for sharing and uploads', crf: 28 },
  high: { label: 'Best quality', blurb: 'Looks the same, still smaller', crf: 23 },
};

export const RESOLUTIONS: { id: ResolutionId; label: string }[] = [
  { id: 'original', label: 'Keep original' },
  { id: '1080', label: '1080p' },
  { id: '720', label: '720p' },
  { id: '480', label: '480p' },
  { id: '360', label: '360p' },
];

export const DEFAULT_SETTINGS: CompressSettings = {
  mode: 'preset',
  preset: 'balanced',
  resolution: 'original',
  targetBytes: 25 * 1024 * 1024,
  codec: 'h264',
  crf: null,
  fps: null,
  muteAudio: false,
};

export const AUDIO_KBPS = 96;
/** Hardware encoders overshoot a requested bitrate a little, so aim under the requested size. */
const TARGET_SAFETY = 0.92;
const MIN_VIDEO_KBPS = 80;

export function planTargetBitrate(
  targetBytes: number,
  durationSec: number,
  audioKbps: number,
): { videoKbps: number; feasible: boolean } {
  const totalKbps = (targetBytes * 8 * TARGET_SAFETY) / durationSec / 1000;
  const videoKbps = Math.floor(totalKbps - audioKbps);
  return { videoKbps: Math.max(videoKbps, MIN_VIDEO_KBPS), feasible: videoKbps >= MIN_VIDEO_KBPS };
}

/** The smallest target that still leaves enough bitrate for a watchable picture. */
export function minTargetBytes(durationSec: number, muteAudio: boolean): number {
  const kbps = MIN_VIDEO_KBPS + (muteAudio ? 0 : AUDIO_KBPS);
  return Math.ceil((((kbps * 1000) / 8) * durationSec) / TARGET_SAFETY);
}
