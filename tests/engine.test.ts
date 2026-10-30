import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Engine, EngineError } from '../src/lib/engine';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';
import { planOutput, type SourceInfo } from '../src/lib/plan';

/**
 * WebCodecs doesn't exist in Node, so Mediabunny is replaced by a fake whose conversions
 * succeed or fail as each test scripts them. Every Conversion.init call takes the next outcome.
 */
type Outcome =
  /** `reachedSec` is how far into the video the conversion got, as Mediabunny reports it at the end. */
  | { kind: 'ok'; bytes?: number; reachedSec?: number }
  | { kind: 'throw'; error: unknown }
  | { kind: 'discard'; track: 'video' | 'audio'; reason: string; then?: Outcome }
  | { kind: 'invalid' }
  | { kind: 'cancel' };

const fake = vi.hoisted(() => ({
  outcomes: [] as Outcome[],
  inits: [] as Record<string, any>[],
  inputsOpened: 0,
  inputsDisposed: 0,
  onExecute: null as null | (() => void),
  audioTrack: { codec: 'opus', channels: 2, sampleRate: 48000 } as null | { codec: string; channels: number; sampleRate: number },
  canMakeAac: (_config: { numberOfChannels: number; sampleRate: number; bitrate: number }): boolean => true,
}));

vi.mock('mediabunny', () => {
  class ConversionCanceledError extends Error {}
  class BlobSource {
    constructor(readonly blob: Blob) {}
  }
  class Input {
    constructor(readonly options: unknown) {
      fake.inputsOpened++;
    }
    dispose() {
      fake.inputsDisposed++;
    }
    async getPrimaryAudioTrack() {
      const t = fake.audioTrack;
      return t && { getCodec: async () => t.codec, getNumberOfChannels: async () => t.channels, getSampleRate: async () => t.sampleRate };
    }
  }
  // Like the real library, refuse anything but a whole, positive number of bits per second.
  const wholeBits = (bitrate: number) => {
    if (!Number.isInteger(bitrate) || bitrate <= 0) throw new TypeError('bitrate must be a positive integer.');
  };
  const canEncodeAudio = async (codec: string, config: { numberOfChannels: number; sampleRate: number; bitrate: number }) => {
    wholeBits(config.bitrate);
    return codec === 'aac' && fake.canMakeAac(config);
  };
  class BufferTarget {
    buffer: ArrayBuffer | null = null;
  }
  class StreamTarget {
    constructor(
      readonly writable: { write(chunk: unknown): Promise<void>; close(): Promise<void> },
      readonly options: unknown,
    ) {}
  }
  class Mp4OutputFormat {
    constructor(readonly options: { fastStart: unknown }) {}
  }
  class Output {
    constructor(readonly options: { format: Mp4OutputFormat; target: BufferTarget | StreamTarget }) {}
    get target() {
      return this.options.target;
    }
  }
  class Quality {
    constructor(readonly options: { bitrate: number }) {
      wholeBits(options.bitrate);
    }
  }

  const track = (type: 'video' | 'audio') => ({ isVideoTrack: () => type === 'video', isAudioTrack: () => type === 'audio' });

  async function finish(outcome: Outcome, output: Output) {
    if (outcome.kind === 'throw') throw outcome.error;
    if (outcome.kind === 'discard') return finish(outcome.then ?? { kind: 'ok' }, output);
    const bytes = new Uint8Array(outcome.kind === 'ok' ? (outcome.bytes ?? 1000) : 1000);
    if (output.target instanceof BufferTarget) output.target.buffer = bytes.buffer;
    else {
      await output.target.writable.write({ type: 'write', data: bytes, position: 0 });
      await output.target.writable.close();
    }
  }

  const Conversion = {
    async init(options: { output: Output }) {
      fake.inits.push(options);
      const outcome = fake.outcomes.shift() ?? { kind: 'ok' };
      const conversion = {
        isValid: outcome.kind !== 'invalid',
        discardedTracks: outcome.kind === 'discard' ? [{ track: track(outcome.track), reason: outcome.reason }] : [],
        onProgress: undefined as undefined | ((fraction: number, reachedSec?: number) => void),
        async execute() {
          fake.onExecute?.();
          if (outcome.kind === 'cancel') throw new ConversionCanceledError();
          conversion.onProgress?.(0.5);
          conversion.onProgress?.(1.2, outcome.kind === 'ok' ? outcome.reachedSec : undefined);
          await finish(outcome, options.output);
        },
        cancel: async () => {},
      };
      return conversion;
    },
  };

  return {
    ALL_FORMATS: [],
    BlobSource,
    BufferTarget,
    canEncodeAudio,
    Conversion,
    ConversionCanceledError,
    Input,
    Mp4OutputFormat,
    Output,
    Quality,
    // The GPU resizer is registered when the engine loads. Nothing is resized here.
    registerVideoSampleTransformer: () => {},
    StreamTarget,
  };
});

/** A save location like the one showSaveFilePicker hands back, kept in memory. */
function fakeSaveLocation(options: { refuse?: Error } = {}) {
  const written: Uint8Array[] = [];
  const handle = {
    name: 'holiday-compressed.mp4',
    opened: 0,
    aborted: 0,
    async createWritable() {
      if (options.refuse) throw options.refuse;
      handle.opened++;
      written.length = 0;
      return {
        write: async (chunk: { data: Uint8Array }) => void written.push(chunk.data),
        close: async () => {},
        abort: async () => void handle.aborted++,
      };
    },
    async getFile() {
      return new File(written as BlobPart[], handle.name, { type: 'video/mp4' });
    },
  };
  return handle;
}

const MB = 1024 ** 2;
const uhd: SourceInfo = { bytes: 170 * 1024 ** 2, durationSec: 30, width: 3840, height: 2160, fps: 30, videoBps: 45_000_000, audioBps: 192_000, hasAudio: true };
const hd: SourceInfo = { ...uhd, width: 1920, height: 1080, videoBps: 16_000_000 };
const file = new File([new Uint8Array(16)], 'holiday.mov', { type: 'video/quicktime' });
const s = (over: Partial<CompressSettings> = {}): CompressSettings => ({ ...DEFAULT_SETTINGS, ...over });
const domError = (name: string) => Object.assign(new Error(name), { name });

function run(settings: CompressSettings, src: SourceInfo, options: Parameters<InstanceType<typeof Engine>['compress']>[4] = {}) {
  const progress: number[] = [];
  const engine = new Engine();
  const result = engine.compress(file, settings, src, (f) => progress.push(f), options);
  return { engine, result, progress };
}

beforeEach(() => {
  fake.outcomes = [];
  fake.inits = [];
  fake.inputsOpened = 0;
  fake.inputsDisposed = 0;
  fake.onExecute = null;
  fake.audioTrack = { codec: 'opus', channels: 2, sampleRate: 48000 };
  fake.canMakeAac = () => true;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('keeping the sound as AAC, which plays everywhere', () => {
  const audioOf = () => fake.inits[0].audio;

  it('uses the planned bitrate when the browser can make it', async () => {
    await run(s(), { ...hd, audioBps: 64_000 }).result;
    expect(audioOf().codec).toBe('aac');
    expect(audioOf().quality.options.bitrate).toBe(64_000);
    expect(audioOf()).not.toHaveProperty('sampleRate');
  });

  it('copes with the fractional bitrate that a real file measures to', async () => {
    // Found in the browser: a voice clip at about 33 kbps made every attempt fail.
    await run(s(), { ...hd, audioBps: 64_321.7 }).result;
    expect(audioOf().codec).toBe('aac');
    expect(audioOf().quality.options.bitrate).toBe(64_322);
  });

  it('steps up to a bitrate the browser accepts instead of switching to another format', async () => {
    fake.canMakeAac = ({ bitrate }) => bitrate >= 96_000; // Windows' AAC encoder
    await run(s(), { ...hd, audioBps: 32_000 }).result;
    expect(audioOf().codec).toBe('aac');
    expect(audioOf().quality.options.bitrate).toBe(96_000);
  });

  it('resamples to 48 kHz when the original rate cannot be made into AAC', async () => {
    fake.audioTrack = { codec: 'opus', channels: 1, sampleRate: 22_050 };
    fake.canMakeAac = ({ sampleRate, bitrate }) => sampleRate === 48_000 && bitrate >= 96_000;
    await run(s(), { ...hd, audioBps: 48_000 }).result;
    expect(audioOf()).toMatchObject({ codec: 'aac', sampleRate: 48_000 });
    expect(audioOf().quality.options.bitrate).toBe(96_000);
  });

  it('lets the library choose another format when AAC cannot be made at all', async () => {
    fake.canMakeAac = () => false;
    await run(s(), hd).result;
    expect(audioOf()).not.toHaveProperty('codec');
    expect(audioOf().quality.options.bitrate).toBe(96_000);
  });

  it('copies AAC sound that is already at or under the planned bitrate, instead of re-encoding it', async () => {
    fake.audioTrack = { codec: 'aac', channels: 2, sampleRate: 48000 };
    await run(s(), { ...hd, audioBps: 96_000 }).result;
    expect(audioOf()).toEqual({ codec: 'aac' });
  });

  it('re-encodes AAC sound that is bigger than planned', async () => {
    fake.audioTrack = { codec: 'aac', channels: 2, sampleRate: 48000 };
    await run(s(), { ...hd, audioBps: 192_000 }).result;
    expect(audioOf()).toMatchObject({ codec: 'aac', forceTranscode: true });
    expect(audioOf().quality.options.bitrate).toBe(96_000);
  });

  describe('in a browser that cannot make AAC (Firefox)', () => {
    const videoOf = () => fake.inits[0].video.quality.options.bitrate;
    const aacSource = { ...hd, audioBps: 192_000 };
    beforeEach(() => {
      fake.canMakeAac = () => false;
      fake.audioTrack = { codec: 'aac', channels: 2, sampleRate: 48000 };
    });

    it('copies AAC sound as it is rather than turning it into Opus', async () => {
      await run(s(), aacSource).result;
      expect(audioOf()).toEqual({ codec: 'aac' });
      expect(videoOf()).toBe(planOutput(s(), aacSource).videoBps);
    });

    it('pays for the bigger sound with picture bits when aiming for a size', async () => {
      const settings = s({ mode: 'target', targetBytes: 5 * MB });
      await run(settings, aacSource).result;
      expect(audioOf()).toEqual({ codec: 'aac' });
      expect(videoOf()).toBe(planOutput(settings, aacSource).videoBps - (192_000 - 96_000));
    });

    it('lets the library choose another format when the sound would eat most of a small size target', async () => {
      const settings = s({ mode: 'target', targetBytes: 1 * MB });
      await run(settings, { ...aacSource, audioBps: 320_000 }).result;
      expect(audioOf()).not.toHaveProperty('codec');
      expect(videoOf()).toBe(planOutput(settings, { ...aacSource, audioBps: 320_000 }).videoBps);
    });
  });

  it('does not look for sound when it is being removed', async () => {
    fake.canMakeAac = () => {
      throw new Error('should not be asked');
    };
    await run(s({ muteAudio: true }), hd).result;
    expect(audioOf()).toEqual({ discard: true });
  });
});

describe('keeping the result in memory', () => {
  it('returns an MP4 of what the encoder produced, with progress kept between 0 and 1', async () => {
    fake.outcomes = [{ kind: 'ok', bytes: 4096 }];
    const { result, progress } = run(s(), hd);
    const done = await result;
    expect(done.savedToDisk).toBe(false);
    expect(done.blob.type).toBe('video/mp4');
    expect(done.blob.size).toBe(4096);
    expect(done.warnings).toEqual([]);
    expect(progress).toEqual([0.5, 1]);
    expect(fake.inits[0].output.options.format.options.fastStart).toBe('in-memory');
  });

  it.each([
    ['smallest file', s({ preset: 'small' })],
    ['balanced', s()],
    ['H.265 best quality', s({ codec: 'h265', preset: 'high' })],
    ['target 25 MB', s({ mode: 'target', targetBytes: 25 * MB })],
    ['sound removed, 24 fps', s({ muteAudio: true, fps: 24 })],
  ])('hands the encoder the planned settings: %s', async (_name, settings) => {
    await run(settings, uhd).result;
    const { video, audio } = fake.inits[0];
    expect(video.codec).toBe(settings.codec === 'h265' ? 'hevc' : 'avc');
    expect(video.hardwareAcceleration).toBe('no-preference');
    expect(video.forceTranscode).toBe(true);
    const plan = planOutput(settings, uhd);
    expect([video.width, video.height]).toEqual([plan.width, plan.height]);
    if (settings.fps) expect(video.frameRate).toBe(settings.fps);
    else expect(video).not.toHaveProperty('frameRate');
    if (settings.muteAudio) expect(audio).toEqual({ discard: true });
    else expect(audio.quality.options.bitrate).toBeGreaterThan(0);
  });

  it('fails clearly when the encoder hands back nothing', async () => {
    fake.outcomes = [{ kind: 'ok', bytes: 0 }];
    await expect(run(s(), uhd).result).rejects.toThrow('The compressed file came back empty.');
  });

  // A file cut off part-way (an interrupted copy or download) can still open, because its index
  // survives. The conversion then simply stops where the video data does.
  it('says so when only the start of a damaged video could be read', async () => {
    fake.outcomes = [{ kind: 'ok', reachedSec: 10.2 }];
    const done = await run(s(), hd).result;
    expect(done.warnings).toEqual([
      'Only the first 0:10 of this video could be read, so the compressed copy is shorter. The original file may be damaged.',
    ]);
  });

  it('stays quiet when the whole video was read', async () => {
    fake.outcomes = [{ kind: 'ok', reachedSec: hd.durationSec - 0.1 }];
    expect((await run(s(), hd).result).warnings).toEqual([]);
  });
});

describe('saving straight to disk', () => {
  it('streams into the chosen file and hands that file back', async () => {
    const saveTo = fakeSaveLocation();
    fake.outcomes = [{ kind: 'ok', bytes: 8192 }];
    const done = await run(s(), uhd, { saveTo: saveTo as unknown as FileSystemFileHandle }).result;
    expect(done.savedToDisk).toBe(true);
    expect(done.blob.size).toBe(8192);
    expect((done.blob as File).name).toBe('holiday-compressed.mp4');
    expect(fake.inits[0].output.options.format.options.fastStart).toBe(false);
    expect(saveTo.aborted).toBe(0);
  });

  it('throws away a half-written file when encoding fails', async () => {
    const saveTo = fakeSaveLocation();
    fake.outcomes = [{ kind: 'throw', error: new Error('encoder crashed') }];
    await expect(run(s(), uhd, { saveTo: saveTo as unknown as FileSystemFileHandle }).result).rejects.toThrow('Compression stopped unexpectedly');
    expect(saveTo.opened).toBe(1);
    expect(saveTo.aborted).toBe(1);
  });

  it('closes the video and stops when the chosen place cannot be written to', async () => {
    const saveTo = fakeSaveLocation({ refuse: domError('NotAllowedError') });
    const { result } = run(s(), uhd, { saveTo: saveTo as unknown as FileSystemFileHandle });
    await expect(result).rejects.toThrow("couldn't save to the place you chose");
    expect(fake.inits).toHaveLength(0);
    expect(fake.inputsDisposed).toBe(fake.inputsOpened);
  });
});

describe('when encoding fails', () => {
  it('stops after one pass and says what to try, without retrying', async () => {
    fake.outcomes = [{ kind: 'throw', error: new Error('EncodingError: hardware encoder reset') }];
    const { result, progress } = run(s(), hd);
    await expect(result).rejects.toThrow('Compression stopped unexpectedly. Try again, or choose Smallest file.');
    expect(fake.inits.map((i) => i.video.hardwareAcceleration)).toEqual(['no-preference']);
    expect(progress).not.toContain(0);
  });

  it('says to choose H.264 when the browser has no H.265 encoder', async () => {
    fake.outcomes = [{ kind: 'discard', track: 'video', reason: 'no_encodable_target_codec' }];
    await expect(run(s({ codec: 'h265' }), uhd).result).rejects.toThrow(/can't create H.265 video. Open "More options" and choose H.264/);
    expect(fake.inits).toHaveLength(1);
  });

  it('keeps going without sound when the audio cannot be processed', async () => {
    fake.outcomes = [{ kind: 'discard', track: 'audio', reason: 'undecodable_source_codec' }];
    const done = await run(s(), hd).result;
    expect(done.warnings).toEqual(["The sound couldn't be kept, because your browser can't process this audio format."]);
  });

  it('says plainly when the video is too big for the browser', async () => {
    fake.outcomes = [{ kind: 'throw', error: new RangeError('Array buffer allocation failed') }];
    await expect(run(s(), uhd).result).rejects.toThrow('too big for your browser to handle. Try Smallest file, or a shorter clip.');
  });

  it('says what to do when the computer stops sharing the file', async () => {
    fake.outcomes = [{ kind: 'throw', error: domError('NotReadableError') }];
    await expect(run(s(), uhd).result).rejects.toThrow(/OneDrive, iCloud or on a network drive/);
    expect(fake.inits).toHaveLength(1);
  });

  it('closes the video after a failed pass', async () => {
    fake.outcomes = [{ kind: 'throw', error: new Error('boom') }];
    await run(s(), uhd).result.catch(() => {});
    expect(fake.inputsOpened).toBe(1);
    expect(fake.inputsDisposed).toBe(1);
  });
});

describe('size targets', () => {
  const wanted = 5 * MB;
  const target = (over: Partial<CompressSettings> = {}) => s({ mode: 'target', targetBytes: wanted, ...over });

  it('encodes once, and says nothing, when the result is under the target', async () => {
    fake.outcomes = [{ kind: 'ok', bytes: wanted - 1000 }];
    const done = await run(target(), hd).result;
    expect(fake.inits).toHaveLength(1);
    expect(done.warnings).toEqual([]);
  });

  it('encodes once, and says so honestly, when the result is over the target', async () => {
    fake.outcomes = [{ kind: 'ok', bytes: Math.round(wanted * 1.1) }];
    const done = await run(target(), hd).result;
    expect(fake.inits).toHaveLength(1);
    expect(done.blob.size).toBe(Math.round(wanted * 1.1));
    expect(done.warnings).toEqual(["We couldn't get this video under 5.0 MB. It came out at 5.5 MB."]);
  });

  it('never warns about size for a quality preset, however big the result', async () => {
    fake.outcomes = [{ kind: 'ok', bytes: wanted * 20 }];
    expect((await run(s(), hd).result).warnings).toEqual([]);
  });
});

describe('cancelling', () => {
  it('stops and says it was cancelled', async () => {
    fake.outcomes = [{ kind: 'cancel' }];
    const { engine, result } = run(s(), uhd);
    fake.onExecute = () => engine.cancel();
    const error = await result.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(EngineError);
    expect((error as InstanceType<typeof EngineError>).kind).toBe('cancelled');
    expect(fake.inits).toHaveLength(1);
  });

  it('reports a cancel, not a failure, when the encoder fails as it is cancelled', async () => {
    fake.outcomes = [{ kind: 'throw', error: new Error('boom') }];
    const { engine, result } = run(s(), uhd);
    fake.onExecute = () => engine.cancel();
    await expect(result).rejects.toMatchObject({ kind: 'cancelled' });
    expect(fake.inits).toHaveLength(1);
  });
});
