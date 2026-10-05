import { formatBytes, formatDuration } from './format';
import {
  AUDIO_KBPS,
  PRESETS,
  minTargetBytes,
  planTargetBitrate,
  type Codec,
  type CompressSettings,
  type ResolutionId,
} from './settings';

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

export function planOutput(s: CompressSettings, src: SourceInfo): OutputPlan {
  const limit = s.resolution === 'original' ? null : Number(s.resolution);
  const { width, height } = fitShortSide(src.width, src.height, limit);

  const srcFps = src.fps > 0 ? src.fps : 30;
  const cap = s.fps && srcFps > s.fps + 0.5 ? s.fps : null;
  const frameRate = cap ?? (srcFps > ORDINARY_FPS ? Math.round(srcFps * 100) / 100 : null);
  const fps = frameRate ?? srcFps;

  // Rounded because the original's measured average is a fraction, and encoders take whole bits only.
  const audioBps =
    s.muteAudio || !src.hasAudio
      ? null
      : Math.round(Math.max(32_000, Math.min(AUDIO_KBPS * 1000, src.audioBps ?? Infinity)));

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

/** Above this estimated output size the result is written straight to disk instead of held in memory. */
export const SAVE_TO_DISK_BYTES = 700 * 1024 ** 2;

export function estimateOutputBytes(plan: OutputPlan, durationSec: number): number {
  return Math.round((durationSec * (plan.videoBps + (plan.audioBps ?? 0))) / 8);
}

/** Missing a size target by more than this means the encoder can't go lower at this size, so the picture gets smaller too. */
const BIG_MISS = 1.15;
const STEP_DOWN_SIZES = [1080, 720, 480, 360] as const;

/**
 * When a size target was missed (very detailed video can't be squeezed below a point at a given
 * size), the settings for one more try: aim lower by as much as it missed, and step down to the
 * next smaller size if it missed by a lot. null when nothing smaller is left to try.
 */
export function retryForTarget(
  s: CompressSettings,
  src: SourceInfo,
  achievedBytes: number,
  wantedBytes: number,
): { settings: CompressSettings; note: string | null } | null {
  if (s.mode !== 'target' || achievedBytes <= wantedBytes) return null;

  const floor = minTargetBytes(src.durationSec, s.muteAudio || !src.hasAudio);
  const aimLower = Math.max(Math.floor(s.targetBytes * (wantedBytes / achievedBytes) * 0.95), floor);
  const canAimLower = aimLower < s.targetBytes;

  if (achievedBytes / wantedBytes > BIG_MISS || !canAimLower) {
    // A smaller picture needs far fewer bits, so the bitrate target stays as it is.
    const plan = planOutput(s, src);
    const limit = STEP_DOWN_SIZES.find((size) => size < Math.min(plan.width, plan.height));
    if (limit) {
      return {
        settings: { ...s, resolution: String(limit) as ResolutionId },
        note: `To get under your size, it was saved at ${limit}p.`,
      };
    }
  }
  return canAimLower ? { settings: { ...s, targetBytes: aimLower }, note: null } : null;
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

/** One way of encoding the video. Later attempts give up more to get the job through. */
export interface Attempt {
  hardware: 'no-preference' | 'prefer-software';
  settings: CompressSettings;
  /** What was changed from the person's choices, to tell them afterwards. */
  notes: string[];
}

const SOFTWARE_NOTE = "This device's fast video encoder couldn't handle the file, so the slower software encoder was used.";
const H264_NOTE = "H.265 didn't work on this device, so the video was saved as H.264.";
const stepDownNote = (limit: number) => `To get this video through, it was saved at ${limit}p.`;

/**
 * The attempts to make, in order, when encoding fails: the person's own settings first, then
 * software encoding, then H.264, then smaller sizes. Sizes the video is already below are skipped.
 */
export function fallbackAttempts(s: CompressSettings, src: SourceInfo): Attempt[] {
  const plan = planOutput(s, src);
  const shortSide = Math.min(plan.width, plan.height);
  const attempts: Attempt[] = [{ hardware: 'no-preference', settings: s, notes: [] }];

  let current = s;
  const notes: string[] = [SOFTWARE_NOTE];
  attempts.push({ hardware: 'prefer-software', settings: current, notes: [...notes] });

  if (current.codec === 'h265') {
    current = { ...current, codec: 'h264' };
    notes.push(H264_NOTE);
    attempts.push({ hardware: 'prefer-software', settings: current, notes: [...notes] });
  }
  for (const limit of [1080, 720] as const) {
    if (shortSide <= limit) continue;
    current = { ...current, resolution: String(limit) as CompressSettings['resolution'] };
    notes.push(stepDownNote(limit));
    attempts.push({ hardware: 'prefer-software', settings: current, notes: [...notes] });
  }
  return attempts;
}
