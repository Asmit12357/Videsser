/** Compression uses the browser's own video encoder and decoder (WebCodecs). */
export function supportsCompression(): boolean {
  return typeof VideoEncoder !== 'undefined' && typeof VideoDecoder !== 'undefined';
}

/** H.265 encoding depends on the device, so the option is only offered where it works. */
export async function supportsHevcEncode(): Promise<boolean> {
  if (typeof VideoEncoder === 'undefined') return false;
  try {
    const { supported } = await VideoEncoder.isConfigSupported({
      codec: 'hvc1.1.6.L93.B0',
      width: 1280,
      height: 720,
      bitrate: 2_000_000,
      framerate: 30,
    });
    return supported === true;
  } catch {
    return false;
  }
}

/** Whether this device has a hardware encoder for a video of this size. Without one, encoding is much slower. */
export async function supportsHardwareEncode(width: number, height: number, codec: 'h264' | 'h265'): Promise<boolean> {
  if (typeof VideoEncoder === 'undefined') return false;
  try {
    const { supported } = await VideoEncoder.isConfigSupported({
      codec: codec === 'h265' ? 'hvc1.1.6.L153.B0' : 'avc1.640033',
      width,
      height,
      bitrate: 10_000_000,
      framerate: 30,
      hardwareAcceleration: 'prefer-hardware',
    });
    return supported === true;
  } catch {
    return false;
  }
}
