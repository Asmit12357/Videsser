import { formatBytes, formatDuration } from './format';
import {
  AUDIO_KBPS,
  PRESETS,
  minTargetBytes,
  planTargetBitrate,
  type Codec,
  type CompressSettings,
} from './settings';

/** What we learned about the input file. */
export interface SourceInfo {
  /** The file's size on disk. */
  bytes: number;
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
  /** The rate to encode at: the person's cap, or a fast source's own rate. null keeps the source rate. */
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
  // An odd original size rounds down, so it is never stretched by a pixel.
  const fit = (side: number) => Math.min(even(side * scale), Math.max(2, side - (side % 2)));
  return { width: fit(width), height: fit(height) };
}

/**
 * Encoders assume about 30 fps unless told otherwise, so faster video would get far more bits
 * than planned. Above this rate the real rate is passed on.
 */
const ORDINARY_FPS = 31;

/** Files bigger or longer than this are made 240p rather than 360p. */
const BIG_FILE_BYTES = 500 * 1024 ** 2;
const LONG_VIDEO_SEC = 10 * 60;
/** Faster video is brought down to this rate, which halves the frames to encode for 60 fps phone video. */
const AUTO_FPS = 30;

/**
 * The size and frame rate "auto" picks. Speed matters more than detail here: encoding time follows
 * the number of pixels, so most videos become 360p and big ones 240p. Best quality keeps up to 1080p
 * and the original frame rate, so it still looks the same.
 */
export function autoSize(s: CompressSettings, src: SourceInfo): { shortSide: number; fpsCap: number | null } {
  if (s.mode === 'preset' && s.preset === 'high') return { shortSide: 1080, fpsCap: null };
  const big = src.bytes > BIG_FILE_BYTES || src.durationSec > LONG_VIDEO_SEC;
  return { shortSide: big || (s.mode === 'preset' && s.preset === 'small') ? 240 : 360, fpsCap: AUTO_FPS };
}

/**
 * Encoders can't spend less than a certain amount on each pixel, so a small size target spread over
 * too big a picture comes out over the size. Measured on very detailed video, this many bits per
 * pixel per frame still lands under the target in one pass.
 */
const TARGET_MIN_BPP = 0.04;
const TARGET_STEP_DOWN = [240, 144];

/** Makes the picture smaller until a size target leaves each pixel enough bits to land under it. */
function fitBudget(src: SourceInfo, shortSide: number, fps: number, videoBps: number): number {
  for (const smaller of TARGET_STEP_DOWN) {
    if (smaller >= shortSide) continue;
    const { width, height } = fitShortSide(src.width, src.height, shortSide);
    if (videoBps / (width * height * fps) >= TARGET_MIN_BPP) break;
    shortSide = smaller;
  }
  return shortSide;
}

export function planOutput(s: CompressSettings, src: SourceInfo): OutputPlan {
  const auto = s.resolution === 'auto' ? autoSize(s, src) : null;

  const srcFps = src.fps > 0 ? src.fps : 30;
  const wanted = s.fps ?? auto?.fpsCap ?? null;
  const cap = wanted && srcFps > wanted + 0.5 ? wanted : null;
  const frameRate = cap ?? (srcFps > ORDINARY_FPS ? Math.round(srcFps * 100) / 100 : null);
  const fps = frameRate ?? srcFps;

  // Rounded because the original's measured average is a fraction, and encoders take whole bits only.
  const audioBps =
    s.muteAudio || !src.hasAudio
      ? null
      : Math.round(Math.max(32_000, Math.min(AUDIO_KBPS * 1000, src.audioBps ?? Infinity)));

  const targetBps =
    s.mode === 'target' ? planTargetBitrate(s.targetBytes, src.durationSec, (audioBps ?? 0) / 1000).videoKbps * 1000 : null;
  let limit = auto ? auto.shortSide : s.resolution === 'original' ? null : Number(s.resolution);
  if (auto && targetBps !== null) limit = fitBudget(src, auto.shortSide, fps, targetBps);
  const { width, height } = fitShortSide(src.width, src.height, limit);

  let videoBps: number;
  if (targetBps !== null) {
    videoBps = targetBps;
  } else {
    const crf = s.crf ?? PRESETS[s.preset].crf;
    videoBps = width * height * fps * bitsPerPixel(crf, s.codec);
    if (src.videoBps) videoBps = Math.min(videoBps, src.videoBps * SOURCE_CAP);
    videoBps = Math.max(videoBps, MIN_VIDEO_BPS);
  }

  return { width, height, frameRate, videoBps: Math.round(videoBps), audioBps };
}

/** Above this estimated output size the result is written straight to disk instead of held in memory. */
export const SAVE_TO_DISK_BYTES = 700 * 1024 ** 2;

export function estimateOutputBytes(plan: OutputPlan, durationSec: number): number {
  return Math.round((durationSec * (plan.videoBps + (plan.audioBps ?? 0))) / 8);
}

/** What's wrong with a size target, in words for the person, or null when it's usable. */
export function targetProblem(bytes: number | null, fileBytes: number, src: SourceInfo, muteAudio: boolean): string | null {
  if (!bytes) return 'Enter a size greater than zero.';
  if (bytes >= fileBytes) return `That's not smaller than the original (${formatBytes(fileBytes)}). Choose a smaller size.`;
  const min = minTargetBytes(src.durationSec, muteAudio || !src.hasAudio);
  if (bytes < min) return `Too small for a ${formatDuration(src.durationSec)} video. Try at least ${formatBytes(min)}.`;
  return null;
}

export function shouldSaveToDisk(s: CompressSettings, src: SourceInfo): boolean {
  return estimateOutputBytes(planOutput(s, src), src.durationSec) >= SAVE_TO_DISK_BYTES;
}
