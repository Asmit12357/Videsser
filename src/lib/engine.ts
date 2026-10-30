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
import { msg } from './messages';
import { planOutput, type SourceInfo } from './plan';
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
}

/** A result this much shorter than the original means the video data ran out early. */
const MISSING_END_SEC = 0.5;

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
 *
 * A browser with no AAC encoder (Firefox) would make Opus, which iPhones and QuickTime don't play.
 * There, AAC sound is copied even when it is bigger than planned, as long as it takes no more than
 * `spareBps` extra. `extraBps` says how much more than planned the copied sound takes.
 */
async function audioOptions(input: Input, plannedBps: number, source: SourceInfo, spareBps: number) {
  const track = await input.getPrimaryAudioTrack();
  if (track) {
    const aac = (await track.getCodec()) === 'aac';
    if (aac && source.audioBps && source.audioBps <= plannedBps * COPY_AUDIO_SLACK) {
      return { options: { codec: 'aac' as const }, extraBps: 0 };
    }
    const numberOfChannels = await track.getNumberOfChannels();
    const original = await track.getSampleRate();
    const bitrates = [plannedBps, ...AAC_BITRATES.filter((bitrate) => bitrate > plannedBps)];
    for (const sampleRate of original === 48_000 ? [original] : [original, 48_000]) {
      for (const bitrate of bitrates) {
        if (await canEncodeAudio('aac', { numberOfChannels, sampleRate, bitrate })) {
          return {
            options: {
              codec: 'aac' as const,
              quality: new Quality({ bitrate }),
              ...(sampleRate === original ? {} : { sampleRate }),
              forceTranscode: true,
            },
            extraBps: 0,
          };
        }
      }
    }
    const extraBps = (source.audioBps ?? Infinity) - plannedBps;
    if (aac && extraBps <= spareBps) return { options: { codec: 'aac' as const }, extraBps };
  }
  return { options: { quality: new Quality({ bitrate: plannedBps }), forceTranscode: true }, extraBps: 0 };
}

/** Reads length, size, frame rate and bitrates without decoding the whole video. */
export async function inspect(file: File): Promise<SourceInfo> {
  const input = openInput(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new EngineError('unsupported', msg('noVideoTrack'));
    if (!(await video.canDecode())) {
      throw new EngineError(
        'unsupported',
        msg('cantDecode', { codec: (await video.getCodec()) ?? msg('cantDecodeUnknown') }),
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
      bytes: file.size,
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
    throw new EngineError('unsupported', msg('unreadable'));
  } finally {
    input.dispose();
  }
}

/** Turns whatever the browser threw into a plain message. */
function explain(error: unknown): EngineError {
  if (error instanceof EngineError) return error;
  const name = error instanceof Error ? error.name : '';
  const message = error instanceof Error ? error.message : String(error);
  if (name === 'NotReadableError' || name === 'NotFoundError' || name === 'SecurityError') {
    return new EngineError('failed', msg('fileGone'));
  }
  if (name === 'QuotaExceededError' || name === 'RangeError' || /memory|allocation/i.test(message)) {
    return new EngineError('failed', msg('tooBig'));
  }
  return new EngineError('failed', msg('stopped'));
}

export class Engine {
  private conversion: Conversion | null = null;
  private cancelled = false;

  /**
   * Re-encodes `file` to an MP4 in one pass, with the browser's video encoder (the browser picks the
   * device's fast hardware encoder when it has one). `onProgress` receives a fraction from 0 to 1.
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
    try {
      const { blob, warnings, savedToDisk } = await this.encode(file, settings, source, onProgress, options.saveTo);
      if (settings.mode === 'target' && blob.size > settings.targetBytes) {
        warnings.push(msg('overTarget', { target: formatBytes(settings.targetBytes), size: formatBytes(blob.size) }));
      }
      return { blob, elapsedMs: performance.now() - started, warnings, savedToDisk };
    } catch (error) {
      if (this.cancelled || error instanceof ConversionCanceledError) {
        throw new EngineError('cancelled', msg('cancelledError'));
      }
      console.error('[compress] failed', error);
      throw explain(error);
    }
  }

  private async encode(
    file: File,
    settings: CompressSettings,
    source: SourceInfo,
    onProgress: (fraction: number) => void,
    saveTo: FileSystemFileHandle | undefined,
  ): Promise<Omit<CompressResult, 'elapsedMs'>> {
    const plan = planOutput(settings, source);
    const writable = saveTo
      ? await saveTo.createWritable().catch((error: unknown) => {
          console.error('[compress] could not open the save location', error);
          throw new EngineError('failed', msg('cantSave'));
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
      // A size target pays for sound kept bigger than planned with picture bits, up to half of them.
      const target = settings.mode === 'target';
      const audio = plan.audioBps ? await audioOptions(input, plan.audioBps, source, target ? plan.videoBps / 2 : Infinity) : null;
      const videoBps = target ? plan.videoBps - (audio?.extraBps ?? 0) : plan.videoBps;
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
          quality: new Quality({ bitrate: Math.round(videoBps) }),
          hardwareAcceleration: 'no-preference',
          forceTranscode: true,
        },
        audio: audio?.options ?? { discard: true },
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
              ? msg('cantEncode', { codec: settings.codec === 'h265' ? 'H.265' : 'H.264' })
              : msg('cantDecodeFormat'),
          );
        }
        if (track.isAudioTrack()) warnings.push(msg('soundDropped'));
      }
      if (!conversion.isValid) throw new EngineError('unsupported', msg('unreadable'));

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
          msg('cutShort', { duration: formatDuration(readSec) }),
        );
      }

      if (saveTo) {
        const saved = await saveTo.getFile();
        if (saved.size === 0) throw new EngineError('failed', msg('empty'));
        return { blob: saved, warnings, savedToDisk: true };
      }
      const buffer = (output.target as BufferTarget).buffer;
      if (!buffer || buffer.byteLength === 0) throw new EngineError('failed', msg('empty'));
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
