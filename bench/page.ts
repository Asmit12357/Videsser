/**
 * The benchmark's in-page half. bench/run.ts bundles this, opens it in the installed Chrome and calls
 * the functions it puts on `window`. It drives the real engine, so the numbers are what visitors get.
 */
import * as mb from 'mediabunny';
import { Engine, inspect } from '../src/lib/engine';
import { fitShortSide } from '../src/lib/plan';
import { DEFAULT_SETTINGS, type CompressSettings } from '../src/lib/settings';

export interface BenchSettings extends Partial<CompressSettings> {
  /** For "Hit a file size": the target as a share of the original file. */
  targetShare?: number;
}

export interface BenchResult {
  ms: number;
  /** Seconds of video compressed per second of waiting. */
  speed: number;
  inBytes: number;
  outBytes: number;
  /** Extra passes: fallbacks after a failure, and squeezes after missing a size target. */
  retries: number;
  warnings: string[];
}

export interface StageResult {
  ms: number;
  fps: number;
  frames: number;
}

async function load(name: string): Promise<File> {
  const blob = await (await fetch(`/clips/${name}`)).blob();
  return new File([blob], name, { type: 'video/mp4' });
}

/** Compresses one clip the way the tool does and reports how long it took. */
async function bench(name: string, settings: BenchSettings): Promise<BenchResult> {
  const file = await load(name);
  const source = await inspect(file);
  const { targetShare, ...patch } = settings;
  const chosen: CompressSettings = { ...DEFAULT_SETTINGS, ...patch };
  if (targetShare) chosen.targetBytes = Math.round(file.size * targetShare);
  let retries = 0;
  const started = performance.now();
  const result = await new Engine().compress(file, chosen, source, () => {}, { onRetry: () => retries++ });
  const ms = performance.now() - started;
  return { ms, speed: source.durationSec / (ms / 1000), inBytes: file.size, outBytes: result.blob.size, retries, warnings: result.warnings };
}

/**
 * Times one part of the work on its own: reading and decoding every frame, and, when `shortSide` is
 * set, also resizing each one the way the engine does before encoding.
 */
async function stage(name: string, shortSide: number | null): Promise<StageResult> {
  const input = new mb.Input({ source: new mb.BlobSource(await load(name)), formats: mb.ALL_FORMATS });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error('no video');
    const size = fitShortSide(await track.getDisplayWidth(), await track.getDisplayHeight(), shortSide);
    let frames = 0;
    const started = performance.now();
    for await (const sample of new mb.VideoSampleSink(track).samples()) {
      // `alpha: 'discard'` as the engine's conversion asks for it.
      if (shortSide) (await sample.transform({ width: size.width, height: size.height, fit: 'fill', alpha: 'discard' })).close();
      sample.close();
      frames++;
    }
    const ms = performance.now() - started;
    return { ms, fps: frames / (ms / 1000), frames };
  } finally {
    input.dispose();
  }
}

Object.assign(window, { mb, bench, stage });
document.title = 'ready';
