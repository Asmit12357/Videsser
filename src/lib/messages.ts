/**
 * Every sentence the compressor writes while it runs. English is built in; a translated page hands
 * its own set to setMessages() before the tool starts (see Compressor.astro). {name} marks a value
 * filled in at run time.
 */
export const MESSAGES_EN = {
  /** The decimal mark in sizes such as "1.5 MB". */
  decimal: '.',
  /** Size units, smallest first, separated by spaces. French writes "Mo" for MB. */
  units: 'B KB MB GB TB',

  // Picking a file
  notAVideo: "That doesn't look like a video. Choose an MP4, MOV, MKV or WebM file.",
  largeFile: 'This is a large file, so it can take a while. Keep this tab open until it finishes.',
  reading: 'Reading your video',
  selected: '{name} selected.',
  unreadable: "This file couldn't be read. It may be damaged, or in a format we don't support yet. Try an MP4, MOV, MKV or WebM file.",
  noVideoTrack: 'No video was found in this file.',
  cantDecode: "Your browser can't open this video's format ({codec}). Try Chrome or Edge, or convert it to MP4 first.",
  cantDecodeUnknown: 'unknown',
  cantLoad: "The compressor couldn't load. Check your internet connection, then reload the page.",
  noSupport: "This browser can't compress video yet. Try the latest Chrome, Edge, Safari or Firefox on a computer.",

  // The size target
  targetEmpty: 'Enter a size greater than zero.',
  targetNotSmaller: "That's not smaller than the original ({size}). Choose a smaller size.",
  targetTooSmall: 'Too small for a {duration} video. Try at least {size}.',
  targetHint: '{from} to about {to}, {percent}% smaller. The result can land a little under the target.',

  // The quality slider
  crfHint: 'Lower numbers look better and make bigger files.',
  crfHintLevel: 'Quality level {level}. Lower numbers look better and make bigger files.',

  // Compressing
  compressing: 'Compressing. This can take a few minutes.',
  stillWorking: 'Your video is still being compressed.',
  cancelled: 'Cancelled.',
  cancelledError: 'Compression cancelled.',
  etaUnderMinute: 'Less than a minute left',
  etaOneMinute: 'About 1 minute left',
  etaMinutes: 'About {minutes} minutes left',
  etaHours: 'About {hours} hours left',
  saveType: 'MP4 video',

  // Things that can go wrong
  somethingWrong: 'Something went wrong. Try again.',
  fileGone: "Your computer stopped sharing this file part-way through. If it's in OneDrive, iCloud or on a network drive, copy it to a local folder first and try again.",
  tooBig: 'This video is too big for your browser to handle. Try Smallest file, or a shorter clip.',
  stopped: 'Compression stopped unexpectedly. Try again, or choose Smallest file.',
  cantSave: "We couldn't save to the place you chose. Try again and pick a different folder.",
  cantEncode: 'Your browser can\'t create {codec} video. Open "More options" and choose H.264, or try Chrome, Edge or Safari.',
  cantDecodeFormat: "Your browser can't open this video's format. Try Chrome or Edge, or convert it to MP4 first.",
  empty: 'The compressed file came back empty.',

  // The result
  overTarget: "We couldn't get this video under {target}. It came out at {size}.",
  soundDropped: "The sound couldn't be kept, because your browser can't process this audio format.",
  cutShort: 'Only the first {duration} of this video could be read, so the compressed copy is shorter. The original file may be damaged.',
  noSavings: 'No savings',
  savedLine: 'Your video went from {from} to {to} in {took}.',
  notSmallerLine: 'This video was already well compressed, so the result is {percent}% bigger. Try the smallest file setting.',
  oneSecond: '1 second',
  seconds: '{count} seconds',
  sizeBarSmaller: 'The compressed video is {percent}% of the original size',
  sizeBarNotSmaller: 'The compressed video is not smaller than the original',
  download: 'Download compressed video',
  downloadAnyway: 'Download anyway',
  savedTo: 'Saved to your computer as {name}, in the place you chose.',
  h265Note: "H.265 files are smaller, but some players and browsers can't open them. If the preview stays blank, compress again with H.264.",
  done: 'Done. Saved {percent} percent.',
  doneNotSmaller: 'Done. The result is not smaller than the original.',
};

export type Messages = Record<keyof typeof MESSAGES_EN, string>;

let current: Messages = MESSAGES_EN;

/** Switches every message to another language. */
export function setMessages(messages: Messages): void {
  current = messages;
}

/** A message in the page's language, with its {name} parts filled in. */
export function msg(key: keyof Messages, values: Record<string, string | number> = {}): string {
  return current[key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`));
}
