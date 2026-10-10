import { ALL_FORMATS, EncodedPacketSink, FilePathSource, Input } from 'mediabunny';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

/** What a video file really contains, read from the file itself (there is no ffprobe here). */
export interface Probe {
  container: string;
  mimeType: string;
  durationSec: number;
  video: {
    codec: string | null;
    /** Size as players show it, after any rotation in the metadata. */
    displayWidth: number;
    displayHeight: number;
    rotation: number;
    frames: number;
    /** Frames per second, averaged over the whole track. */
    fps: number;
    keyFrames: number;
  } | null;
  audio: { codec: string | null; sampleRate: number; channels: number; packets: number } | null;
}

export async function probe(path: string): Promise<Probe> {
  const input = new Input({ source: new FilePathSource(path), formats: ALL_FORMATS });
  try {
    const format = await input.getFormat();
    const video = await input.getPrimaryVideoTrack();
    const audio = await input.getPrimaryAudioTrack();
    const durationSec = await input.computeDuration();

    let videoInfo: Probe['video'] = null;
    if (video) {
      let frames = 0;
      let keyFrames = 0;
      for await (const packet of new EncodedPacketSink(video).packets(undefined, undefined, { metadataOnly: true })) {
        frames++;
        if (packet.type === 'key') keyFrames++;
      }
      const span = (await video.computeDuration()) - (await video.getFirstTimestamp());
      videoInfo = {
        codec: await video.getCodec(),
        displayWidth: await video.getDisplayWidth(),
        displayHeight: await video.getDisplayHeight(),
        rotation: await video.getRotation(),
        frames,
        fps: span > 0 ? frames / span : 0,
        keyFrames,
      };
    }

    let audioInfo: Probe['audio'] = null;
    if (audio) {
      let packets = 0;
      for await (const _ of new EncodedPacketSink(audio).packets(undefined, undefined, { metadataOnly: true })) packets++;
      audioInfo = {
        codec: await audio.getCodec(),
        sampleRate: await audio.getSampleRate(),
        channels: await audio.getNumberOfChannels(),
        packets,
      };
    }

    return { container: format.name, mimeType: await input.getMimeType(), durationSec, video: videoInfo, audio: audioInfo };
  } finally {
    input.dispose();
  }
}

export async function sha256(path: string): Promise<string> {
  return createHash('sha256').update(await readFile(path)).digest('hex');
}
