import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  ConversionCanceledError,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
} from 'mediabunny';
import { planOutput, type SourceInfo } from './plan';
import type { CompressSettings } from './settings';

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
}

const UNREADABLE =
  "This file couldn't be read. It may be damaged, or in a format we don't support yet. Try an MP4, MOV, MKV or WebM file.";

function openInput(file: File): Input {
  return new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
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
    throw new EngineError('unsupported', UNREADABLE);
  } finally {
    input.dispose();
  }
}

export class Engine {
  private conversion: Conversion | null = null;
  private cancelled = false;

  /**
   * Re-encodes `file` to an MP4 using the browser's hardware-accelerated encoder.
   * `onProgress` receives a fraction from 0 to 1.
   */
  async compress(
    file: File,
    settings: CompressSettings,
    source: SourceInfo,
    onProgress: (fraction: number) => void,
  ): Promise<CompressResult> {
    this.cancelled = false;
    const plan = planOutput(settings, source);
    const input = openInput(file);
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    const started = performance.now();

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
          forceTranscode: true,
        },
        audio: plan.audioBps
          ? { quality: new Quality({ bitrate: plan.audioBps }), forceTranscode: true }
          : { discard: true },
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

      conversion.onProgress = (fraction) => onProgress(Math.min(Math.max(fraction, 0), 1));
      await conversion.execute();

      const buffer = output.target.buffer;
      if (!buffer || buffer.byteLength === 0) throw new EngineError('failed', 'The compressed file came back empty.');
      return { blob: new Blob([buffer], { type: 'video/mp4' }), elapsedMs: performance.now() - started, warnings };
    } catch (error) {
      if (this.cancelled || error instanceof ConversionCanceledError) {
        throw new EngineError('cancelled', 'Compression cancelled.');
      }
      if (error instanceof EngineError) throw error;
      const message = error instanceof Error ? error.message : String(error);
      if (/memory|allocation/i.test(message)) {
        throw new EngineError('failed', 'This video is too big for your browser to handle. Try a smaller resolution, or a shorter clip.');
      }
      throw new EngineError('failed', 'Compression stopped unexpectedly. Try the Balanced preset, or a lower resolution.');
    } finally {
      this.conversion = null;
      input.dispose();
    }
  }

  cancel(): void {
    this.cancelled = true;
    void this.conversion?.cancel().catch(() => {});
  }
}
