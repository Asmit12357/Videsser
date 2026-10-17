import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  canEncodeAudio,
  Conversion,
  ConversionCanceledError,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
  registerVideoSampleTransformer,
  StreamTarget,
  type StreamTargetChunk,
} from 'mediabunny';
import { formatBytes, formatDuration } from './format';
import { fallbackAttempts, planOutput, retryForTarget, type Attempt, type SourceInfo } from './plan';
import { resizeOnGpu } from './resize';
import type { CompressSettings } from './settings';

registerVideoSampleTransformer(resizeOnGpu);

export type EngineErrorKind = 'cancelled' | 'unsupported' | 'failed';

export class EngineError extends Error {
  constructor(
    readonly kind: EngineErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

export interface CompressResult {
  blob: Blob;
  elapsedMs: number;
  /** Things the person should know, e.g. that the sound could not be kept. */
  warnings: string[];
  /** True when the file was written straight to the place the person chose, so there is nothing to download. */
  savedToDisk: boolean;
}

export interface CompressOptions {
  /** When set, the result is written to this file as it is made instead of being held in memory. */
  saveTo?: FileSystemFileHandle;
  /** Called when an attempt failed and another way of encoding is about to be tried. */
  onRetry?: (message: string) => void;
}

interface AttemptResult {
  blob: Blob;
  warnings: string[];
  savedToDisk: boolean;
}

/** How many extra passes may be spent getting a result under the size the person asked for. */
const MAX_SQUEEZES = 2;

/** A result this much shorter than the original means the video data ran out early. */
const MISSING_END_SEC = 0.5;

/** The place the person chose to save to can't be written, so no other way of encoding will help. */
class SaveLocationError extends EngineError {
  constructor() {
    super('failed', "We couldn't save to the place you chose. Try again and pick a different folder.");
  }
}

const UNREADABLE =
  "This file couldn't be read. It may be damaged, or in a format we don't support yet. Try an MP4, MOV, MKV or WebM file.";

function openInput(file: File): Input {
  return new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
}

/** AAC bitrates every encoder offers. Windows' encoder makes nothing below 96 kbps. */
const AAC_BITRATES = [96_000, 128_000, 160_000, 192_000];

/** Sound already this close to the planned bitrate gains nothing from being re-encoded. */
const COPY_AUDIO_SLACK = 1.05;

/**
 * Sound settings that keep the audio as AAC, which plays everywhere. AAC that is already at or under
 * the planned bitrate is copied as it is, which skips decoding and re-encoding it. When the browser
 * can't make AAC at the planned bitrate or sample rate, the nearest workable one is used instead,
 * rather than letting the library quietly switch to a format many players can't open.
 */
async function audioOptions(input: Input, plannedBps: number, source: SourceInfo) {
  const track = await input.getPrimaryAudioTrack();
  if (track) {
    if ((await track.getCodec()) === 'aac' && source.audioBps && source.audioBps <= plannedBps * COPY_AUDIO_SLACK) {
      return { codec: 'aac' as const };
    }
    const numberOfChannels = await track.getNumberOfChannels();
    const original = await track.getSampleRate();
    const bitrates = [plannedBps, ...AAC_BITRATES.filter((bitrate) => bitrate > plannedBps)];
    for (const sampleRate of original === 48_000 ? [original] : [original, 48_000]) {
      for (const bitrate of bitrates) {
        if (await canEncodeAudio('aac', { numberOfChannels, sampleRate, bitrate })) {
          return {
            codec: 'aac' as const,
            quality: new Quality({ bitrate }),
            ...(sampleRate === original ? {} : { sampleRate }),
            forceTranscode: true,
          };
        }
      }
    }
  }
  return { quality: new Quality({ bitrate: plannedBps }), forceTranscode: true };
}

/** Reads length, size, frame rate and bitrates without decoding the whole video. */
export async function inspect(file: File): Promise<SourceInfo> {
  const input = openInput(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new EngineError('unsupported', 'No video was found in this file.');
    if (!(await video.canDecode())) {
      throw new EngineError(
        'unsupported',
        `Your browser can't open this video's format (${(await video.getCodec()) ?? 'unknown'}). Try Chrome or Edge, or convert it to MP4 first.`,
      );
    }
    const audio = await input.getPrimaryAudioTrack();
    const [durationSec, videoStats, audioStats, width, height] = await Promise.all([
      input.computeDuration(),
      video.computePacketStats(200),
      audio ? audio.computePacketStats(200) : Promise.resolve(null),
      video.getDisplayWidth(),
      video.getDisplayHeight(),
    ]);
    return {
      durationSec,
      width,
      height,
      fps: videoStats.averagePacketRate,
      videoBps: videoStats.averageBitrate || null,
      audioBps: audioStats?.averageBitrate || null,
      hasAudio: audio !== null,
    };
  } catch (error) {
    if (error instanceof EngineError) throw error;
    console.error('[inspect] could not read file', error);
    throw new EngineError('unsupported', UNREADABLE);
  } finally {
    input.dispose();
  }
}

/** Turns whatever the browser threw into a plain message, and says whether another way of encoding could help. */
function explain(error: unknown): { failure: EngineError; retry: boolean } {
  if (error instanceof SaveLocationError) return { failure: error, retry: false };
  if (error instanceof EngineError) return { failure: error, retry: true };
  const name = error instanceof Error ? error.name : '';
  const message = error instanceof Error ? error.message : String(error);
  if (name === 'NotReadableError' || name === 'NotFoundError' || name === 'SecurityError') {
    return {
      failure: new EngineError(
        'failed',
        "Your computer stopped sharing this file part-way through. If it's in OneDrive, iCloud or on a network drive, copy it to a local folder first and try again.",
      ),
      retry: false,
    };
  }
  if (name === 'QuotaExceededError' || name === 'RangeError' || /memory|allocation/i.test(message)) {
    return {
      failure: new EngineError('failed', 'This video is too big for your browser to handle. Try a smaller resolution, or a shorter clip.'),
      retry: true,
    };
  }
  return {
    failure: new EngineError('failed', 'Compression stopped unexpectedly. Try the Balanced preset, or a lower resolution.'),
    retry: true,
  };
}

export class Engine {
  private conversion: Conversion | null = null;
  private cancelled = false;

  /**
   * Re-encodes `file` to an MP4 using the browser's hardware-accelerated encoder. If that fails it
   * tries software encoding, then H.264, then smaller sizes before giving up.
   * `onProgress` receives a fraction from 0 to 1.
   */
  async compress(
    file: File,
    settings: CompressSettings,
    source: SourceInfo,
    onProgress: (fraction: number) => void,
    options: CompressOptions = {},
  ): Promise<CompressResult> {
    this.cancelled = false;
    const started = performance.now();
    let firstFailure: EngineError | null = null;

    for (const [index, attempt] of fallbackAttempts(settings, source).entries()) {
      if (index > 0) {
        onProgress(0);
        options.onRetry?.("That didn't work, so we're trying another way. This can take longer.");
      }
      try {
        const first = await this.runAttempt(file, attempt, source, onProgress, options.saveTo);
        const { blob, warnings, savedToDisk } = await this.fitTarget(file, attempt, first, settings.targetBytes, source, onProgress, options);
        return { blob, elapsedMs: performance.now() - started, warnings: [...attempt.notes, ...warnings], savedToDisk };
      } catch (error) {
        if (this.cancelled || error instanceof ConversionCanceledError) {
          throw new EngineError('cancelled', 'Compression cancelled.');
        }
        console.error('[compress] attempt', index + 1, 'failed', error);
        const { failure, retry } = explain(error);
        firstFailure ??= failure;
        if (!retry) throw failure;
      }
    }
    throw firstFailure ?? new EngineError('failed', 'Compression stopped unexpectedly.');
  }

  /**
   * Very detailed video can come out over a size target. Tries again with less video (and a smaller
   * picture when it was far over) and keeps the smallest result. A file being saved straight to disk
   * is left alone, since another attempt would overwrite it.
   */
  private async fitTarget(
    file: File,
    attempt: Attempt,
    first: AttemptResult,
    wantedBytes: number,
    source: SourceInfo,
    onProgress: (fraction: number) => void,
    options: CompressOptions,
  ): Promise<AttemptResult> {
    if (attempt.settings.mode !== 'target') return first;

    let best = first;
    let current = attempt.settings;
    const notes: string[] = [];
    for (let pass = 0; pass < MAX_SQUEEZES && !options.saveTo && best.blob.size > wantedBytes; pass++) {
      const next = retryForTarget(current, source, best.blob.size, wantedBytes);
      if (!next) break;
      onProgress(0);
      options.onRetry?.("That came out over your size, so we're trying again.");
      let result: AttemptResult;
      try {
        result = await this.runAttempt(file, { ...attempt, settings: next.settings }, source, onProgress, undefined);
      } catch (error) {
        if (this.cancelled || error instanceof ConversionCanceledError) {
          throw new EngineError('cancelled', 'Compression cancelled.');
        }
        console.error('[compress] squeeze', pass + 1, 'failed', error);
        break;
      }
      current = next.settings;
      if (result.blob.size >= best.blob.size) break;
      best = result;
      if (next.note) notes.push(next.note);
    }
    if (best.blob.size > wantedBytes) {
      notes.push(
        `We couldn't get this video under ${formatBytes(wantedBytes)}. The smallest we could make it was ${formatBytes(best.blob.size)}.`,
      );
    }
    return { ...best, warnings: [...best.warnings, ...notes] };
  }

  private async runAttempt(
    file: File,
    attempt: Attempt,
    source: SourceInfo,
    onProgress: (fraction: number) => void,
    saveTo: FileSystemFileHandle | undefined,
  ): Promise<AttemptResult> {
    const { settings } = attempt;
    const plan = planOutput(settings, source);
    const writable = saveTo
      ? await saveTo.createWritable().catch((error: unknown) => {
          console.error('[compress] could not open the save location', error);
          throw new SaveLocationError();
        })
      : null;
    const input = openInput(file);
    const output = writable
      ? new Output({
          format: new Mp4OutputFormat({ fastStart: false }),
          target: new StreamTarget(writable as unknown as WritableStream<StreamTargetChunk>, { chunked: true }),
        })
      : new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    let finished = false;

    try {
      const conversion = await Conversion.init({
        input,
        output,
        showWarnings: false,
        video: {
          width: plan.width,
          height: plan.height,
          fit: 'fill',
          ...(plan.frameRate ? { frameRate: plan.frameRate } : {}),
          codec: settings.codec === 'h265' ? 'hevc' : 'avc',
          quality: new Quality({ bitrate: plan.videoBps }),
          hardwareAcceleration: attempt.hardware,
          forceTranscode: true,
        },
        audio: plan.audioBps ? await audioOptions(input, plan.audioBps, source) : { discard: true },
      });
      this.conversion = conversion;
      if (this.cancelled) throw new ConversionCanceledError();

      const warnings: string[] = [];
      for (const { track, reason } of conversion.discardedTracks) {
        if (reason === 'discarded_by_user' || reason === 'max_track_count_reached' || reason === 'max_track_count_of_type_reached') continue;
        if (track.isVideoTrack()) {
          throw new EngineError(
            'unsupported',
            reason === 'no_encodable_target_codec'
              ? `Your browser can't create ${settings.codec === 'h265' ? 'H.265' : 'H.264'} video. Open "More options" and choose H.264, or try Chrome, Edge or Safari.`
              : "Your browser can't open this video's format. Try Chrome or Edge, or convert it to MP4 first.",
          );
        }
        if (track.isAudioTrack()) warnings.push("The sound couldn't be kept, because your browser can't process this audio format.");
      }
      if (!conversion.isValid) throw new EngineError('unsupported', UNREADABLE);

      let readSec: number | null = null;
      conversion.onProgress = (fraction, processedSec) => {
        onProgress(Math.min(Math.max(fraction, 0), 1));
        if (Number.isFinite(processedSec)) readSec = processedSec;
      };
      await conversion.execute();
      finished = true;
      // A file cut off part-way can still open, because its index survives, and then the video
      // simply runs out. Say so, rather than hand back a shorter video as if nothing happened.
      if (readSec !== null && source.durationSec - readSec > MISSING_END_SEC) {
        warnings.push(
          `Only the first ${formatDuration(readSec)} of this video could be read, so the compressed copy is shorter. The original file may be damaged.`,
        );
      }

      if (saveTo) {
        const saved = await saveTo.getFile();
        if (saved.size === 0) throw new EngineError('failed', 'The compressed file came back empty.');
        return { blob: saved, warnings, savedToDisk: true };
      }
      const buffer = (output.target as BufferTarget).buffer;
      if (!buffer || buffer.byteLength === 0) throw new EngineError('failed', 'The compressed file came back empty.');
      return { blob: new Blob([buffer], { type: 'video/mp4' }), warnings, savedToDisk: false };
    } finally {
      this.conversion = null;
      input.dispose();
      if (writable && !finished) await writable.abort().catch(() => {});
    }
  }

  cancel(): void {
    this.cancelled = true;
    void this.conversion?.cancel().catch(() => {});
  }
}
