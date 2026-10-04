import { AUDIO_KBPS, PRESETS, planTargetBitrate, type Codec, type CompressSettings } from './settings';

/** What we learned about the input file. */
export interface SourceInfo {
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  /** Average video bitrate in bits per second, when known. */
  videoBps: number | null;
  audioBps: number | null;
  hasAudio: boolean;
}

/** Everything the encoder needs to know, derived from the settings and the source. */
export interface OutputPlan {
  width: number;
  height: number;
  /** null keeps the source frame rate. */
  frameRate: number | null;
  videoBps: number;
  /** null drops the audio track. */
  audioBps: number | null;
}

const MIN_VIDEO_BPS = 150_000;
/** Bits per pixel per frame that look good for H.264 at the "Best quality" level (CRF 23). */
const BPP_AT_CRF_23 = 0.1;
/** HEVC reaches the same look with roughly this share of H.264's bits. */
const HEVC_SHARE = 0.65;
/** Stay clearly below the source bitrate so a re-encode can't come out larger. */
const SOURCE_CAP = 0.9;

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

export function bitsPerPixel(crf: number, codec: Codec): number {
  const h264 = BPP_AT_CRF_23 * 2 ** ((23 - crf) / 6);
  return codec === 'h265' ? h264 * HEVC_SHARE : h264;
}

/**
 * Limits the shorter side to `limit` pixels (so "720p" means the same for portrait and
 * landscape clips). Never enlarges, and always returns even sizes, which encoders require.
 */
export function fitShortSide(width: number, height: number, limit: number | null): { width: number; height: number } {
  const short = Math.min(width, height);
  const scale = limit && short > limit ? limit / short : 1;
  return { width: even(width * scale), height: even(height * scale) };
}

export function planOutput(s: CompressSettings, src: SourceInfo): OutputPlan {
  const limit = s.resolution === 'original' ? null : Number(s.resolution);
  const { width, height } = fitShortSide(src.width, src.height, limit);

  const srcFps = src.fps > 0 ? src.fps : 30;
  const frameRate = s.fps && srcFps > s.fps + 0.5 ? s.fps : null;
  const fps = frameRate ?? srcFps;

  const audioBps =
    s.muteAudio || !src.hasAudio ? null : Math.max(32_000, Math.min(AUDIO_KBPS * 1000, src.audioBps ?? Infinity));

  let videoBps: number;
  if (s.mode === 'target') {
    videoBps = planTargetBitrate(s.targetBytes, src.durationSec, (audioBps ?? 0) / 1000).videoKbps * 1000;
  } else {
    const crf = s.crf ?? PRESETS[s.preset].crf;
    videoBps = width * height * fps * bitsPerPixel(crf, s.codec);
    if (src.videoBps) videoBps = Math.min(videoBps, src.videoBps * SOURCE_CAP);
    videoBps = Math.max(videoBps, MIN_VIDEO_BPS);
  }

  return { width, height, frameRate, videoBps: Math.round(videoBps), audioBps };
}
