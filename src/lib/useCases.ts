import { dict } from '../i18n';
import { HTML_LANG, localePath, type Lang, type ToolSlug } from '../i18n/languages';

export const tools = [
  { slug: 'discord-video-compressor', title: 'Discord video compressor', label: 'Discord' },
  { slug: 'email-video-compressor', title: 'Email Video Compressor', label: 'Email' },
  { slug: 'whatsapp-video-compressor', title: 'WhatsApp Video Compressor', label: 'WhatsApp' },
  { slug: 'compress-mov-to-mp4', title: 'Compress MOV to MP4', label: 'MOV to MP4' },
  { slug: 'private-video-compressor', title: 'Private Video Compressor', label: 'Private compression' },
] satisfies { slug: ToolSlug; title: string; label: string }[];

export const englishOnlyTools = [
  { slug: 'compress-mp4', title: 'Compress MP4 Free Online, No Upload', label: 'Compress MP4' },
  { slug: 'compress-video-to-10mb', title: 'Compress Video to 10 MB Free', label: 'Compress to 10 MB' },
  { slug: 'compress-video-to-25mb', title: 'Compress Video to 25 MB Free', label: 'Compress to 25 MB' },
] as const;
export type EnglishToolSlug = typeof englishOnlyTools[number]['slug'];

type FAQ = { q: string; a: string };
export function webAppSchema(url: string, name: string, description: string, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name, url, description,
    inLanguage: HTML_LANG[lang],
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any',
    browserRequirements: dict(lang).home.browserRequirements,
    image: new URL('/og.png', url).href,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
}

export function useCaseSchema(site: URL, path: string, title: string, description: string, faqs: FAQ[], lang: Lang = 'en', home = 'Home') {
  return [
    webAppSchema(new URL(path, site).href, title, description, lang),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(({ q, a }) =>
      ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement:
      [[home, localePath(lang, '/')], [title, path]].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(href, site).href })) },
  ];
}

interface UseCase {
  description: string;
  headline: string;
  intro: string;
  limits?: { label: string; limit?: string; aimMB: number }[];
  balanced?: boolean;
  targetNote?: string;
  reference?: {
    caption: string;
    columns: [string, string, string];
    rows: [string, string, string][];
  };
  steps: [string, string, string];
  guidance: [string, string][];
  faqs: FAQ[];
}
export const pages: Record<string, UseCase> = {
  'compress-mp4': {
    description: 'Compress MP4 videos for free with WebCodecs in your browser. Reduce file size without uploading your video. No sign-up or watermark.',
    headline: 'Make your MP4 smaller.',
    intro: 'Start with Balanced MP4 for everyday clips. Choose a file size instead if you have an upload limit.',
    balanced: true,
    steps: ['Choose the original MP4 on your device.', 'Keep H.264 for broad playback support and choose a quality setting.', 'Preview a busy scene before downloading the smaller MP4.'],
    reference: {
      caption: 'How bitrate affects the size of a one-minute MP4',
      columns: ['Total bitrate', 'Approximate size', 'Example'],
      rows: [
        ['1 Mbps', '7.5 MB', 'A simple talking head clip'],
        ['4 Mbps', '30 MB', 'A detailed screen recording'],
        ['8 Mbps', '60 MB', 'A fast-moving sports clip'],
      ],
    },
    guidance: [
      ['Why is my MP4 so large?', 'Multiply the average audio and video bitrate in megabits per second by the duration in seconds, then divide by eight to estimate megabytes. At 4 Mbps, a five-minute video takes about 150 MB.'],
      ['Keep text readable', 'Balanced usually reduces the picture to 360p. For small captions or slide decks, try Best quality and compare the same frame at full size.'],
    ],
    faqs: [
      { q: 'Can I compress MP4 without uploading it?', a: 'Yes. WebCodecs processes the video in your browser on your device.' },
      { q: 'Will my file stay in MP4 format?', a: 'Yes. The compressor saves a new MP4 and leaves your original alone.' },
      { q: 'Why choose H.264?', a: 'Most phones, browsers and video players can play H.264 in an MP4 file.' },
      { q: 'Can I shrink an MP4 without losing quality?', a: 'Re-encoding can remove detail. Start with the original and compare the preview before sharing.' },
      { q: 'Why won’t my MP4 open?', a: 'MP4 is a container. Your browser needs a decoder for the video inside it. Try another device if the codec is unsupported.' },
      { q: 'Does the free version add a watermark?', a: 'No. You can download the compressed MP4 without a watermark or an account.' },
    ],
  },
  'compress-video-to-10mb': {
    description: 'Compress video to under 10 MB online for free. Target 9.5 MB for upload limits on forms and portals. No upload, sign-up or watermark.',
    headline: 'Fit a 10 MB limit.',
    intro: 'The compressor aims for 9.5 MB to leave a little room under a strict 10 MB cap. Check the final size before submitting.',
    limits: [{ label: 'Web form', limit: '10 MB', aimMB: 9.5 }],
    steps: ['Choose your clip from your device.', 'Keep the 9.5 MB target or enter a smaller size.', 'Download the MP4 and check its size before attaching it.'],
    reference: {
      caption: 'Estimated resolution at 9.5 MB for a widescreen clip at 30 fps with audio',
      columns: ['Duration', 'Likely resolution', 'What to check'],
      rows: [
        ['30 seconds', '360p', 'Look for detail in faces and movement.'],
        ['2 minutes', '360p', 'Check captions and fast pans.'],
        ['4 minutes', '240p or lower', 'Small text can be hard to read.'],
      ],
    },
    guidance: [
      ['Check the upload rules', 'Web forms, application portals and older chat or learning systems may cap files at 10 MB. Check whether the limit covers a single video or all attachments together.'],
      ['Give each second more space', 'A longer clip spreads the same number of bytes over more frames. Trim pauses before compressing if you need to keep a demonstration readable.'],
    ],
    faqs: [
      { q: 'Why target 9.5 MB for a 10 MB limit?', a: 'The encoder estimates the final size. A 0.5 MB margin helps absorb small variations.' },
      { q: 'Can I get exactly 10 MB?', a: 'The final size varies with the footage. Check the download and lower the target if necessary.' },
      { q: 'How long can a 10 MB video be?', a: 'There is no fixed duration. A short clip has more room for detail than a long recording with the same file size.' },
      { q: 'Can I keep 1080p at 10 MB?', a: 'Automatic size targeting usually scales down to 360p or less. Use a larger budget if fine detail matters.' },
      { q: 'What if the target is too small?', a: 'Check the minimum size shown for your clip. Trim it in an editor or split it if the portal allows multiple files.' },
      { q: 'Should I compress a 9 MB video?', a: 'If it already meets the upload and format requirements, use the original to avoid losing detail.' },
    ],
  },
  'compress-video-to-25mb': {
    description: 'Compress video to 25 MB in your browser. Target 24 MB for direct uploads or 18 MB for email attachments. Free, with no watermark.',
    headline: 'Fit a 25 MB limit.',
    intro: 'Choose 24 MB for a direct upload or 18 MB if your email provider counts the encoded message.',
    limits: [{ label: 'Direct upload', limit: '25 MB', aimMB: 24 }, { label: 'Email attachment', aimMB: 18 }],
    targetNote: 'For Gmail, Yahoo or Proton Mail, aim for about 18 MB if the 25 MB cap includes the whole message. MIME/Base64 encoding adds about 33%.',
    steps: ['Choose your original video.', 'Select Direct upload or Email attachment.', 'Check the exported MP4 size and attach it to your form or email.'],
    reference: {
      caption: 'Choosing a video size for a 25 MB cap',
      columns: ['Destination', 'Target', 'Room to spare'],
      rows: [
        ['Direct upload', '24 MB', 'About 1 MB for variation in the export.'],
        ['Email', '18 MB', 'About 24 MB after Base64, before headers and line breaks.'],
        ['Email with other files', '15 MB', 'About 20 MB after Base64, leaving more room for attachments.'],
      ],
    },
    guidance: [
      ['Check what the limit covers', 'A form may measure the MP4 alone. A mail server can measure the entire encoded message, including signatures, images and other files.'],
      ['Allow for a stricter recipient', 'If the recipient has a smaller mailbox limit, lower the target before sending. For a long recording, sharing a link may preserve more detail.'],
    ],
    faqs: [
      { q: 'Why aim for 24 MB instead of 25 MB?', a: 'The extra megabyte gives the encoder room to vary while aiming below the upload cap.' },
      { q: 'Can I attach a 24 MB video to an email?', a: 'It depends on how the limit is counted. Base64 turns 24 MB into about 32 MB before message headers.' },
      { q: 'Is 18 MB guaranteed to fit?', a: 'No. Other attachments and server rules can reduce the space available. Try 15 MB if the message bounces.' },
      { q: 'How do I fit two clips in one email?', a: 'Divide the available space between them. For an 18 MB total target, try 9 MB per clip.' },
      { q: 'Will the video get shorter?', a: 'Compression keeps the duration. Trim the original first if you want to remove sections.' },
      { q: 'Does the compressor send my video?', a: 'No. It processes the video locally. You choose where to send the downloaded MP4.' },
    ],
  },
  'email-video-compressor': {
    description: 'Compress a video for email in your browser. Pick a target for Gmail, Yahoo, Proton or Outlook and leave room for message encoding before attaching the MP4.',
    headline: 'Fit a video in your email.',
    intro: 'Choose a size for Gmail, Yahoo, Proton or Outlook. Download the MP4 and attach it to your message.',
    limits: [{ label: 'Gmail / Yahoo / Proton', limit: '25 MB', aimMB: 20 }, { label: 'Outlook', limit: '20 MB', aimMB: 16 }],
    steps: ['Choose a video from your device.', 'Pick an email target or enter a smaller size for a strict mail server.', 'Check the downloaded file size before attaching it.'],
    guidance: [
      ['Leave room for the message', 'A mail server may count the encoded message. Base64 adds about a third before MIME headers, line breaks and other attachments. A 24 MB clip alone becomes about 32 MB. Even the 20 MB and 16 MB quick picks can exceed a strict encoded cap. Try 18 MB for a 25 MB message limit or 14 MB for a 20 MB one.'],
      ['Keep the attachment playable', 'Use H.264 MP4 for broad playback support. Compressing below Gmail’s attachment allowance helps you send the clip directly instead of having Gmail insert a Google Drive link.'],
    ],
    faqs: [
      { q: 'Why did Gmail insert a Drive link?', a: 'Gmail switches to Drive when attachments exceed its allowance. Check the combined size of everything attached, then try a smaller MP4.' },
      { q: 'Why does Outlook reject a video under 20 MB?', a: 'The message, encoding and other attachments can count toward the limit. Work accounts and receiving servers can also enforce a lower cap.' },
      { q: 'Does the 20 MB pick guarantee delivery through Yahoo or Proton?', a: 'No. It targets the video file size. If either mail server measures the encoded message, use Another size and leave more room.' },
      { q: 'Can this tool see my attachment or send my email?', a: 'The video is compressed on your device. You download the result and attach it in your own mail app.' },
    ],
  },
  'whatsapp-video-compressor': {
    description: 'Compress a video for WhatsApp in your browser. Choose a smaller MP4 for chat or send it as a Document to preserve the file you exported.',
    headline: 'Shrink a video for WhatsApp.',
    intro: 'Aim for a 60 MB chat video or a 15 MB file for a slower connection. Send the finished MP4 from WhatsApp.',
    limits: [{ label: 'Chat video (standard)', aimMB: 60 }, { label: 'Fast send / slower data', aimMB: 15 }],
    steps: ['Open the original clip.', 'Choose a target based on your connection and clip length.', 'Save the MP4, then choose Media or Document in WhatsApp.'],
    guidance: [
      ['Media or Document?', 'WhatsApp describes default video limits of 64 MB on slower connections and 100 MB on faster ones. Media can be recompressed for chat playback. Sending as a Document preserves the file you choose and supports files up to 2 GB.'],
      ['Spend fewer bytes on the upload', 'Start with the original and preview your export. A smaller target cuts upload time but leaves fewer bits for each second of motion. Sending as Media can add another round of compression.'],
    ],
    faqs: [
      { q: 'Which target should I use for chat?', a: 'Try 60 MB for a standard chat video. Choose 15 MB if upload time matters more than detail. Check the actual output size before sending.' },
      { q: 'Will compressing a video make it fit my Status?', a: 'WhatsApp Status allows up to 90 seconds. A smaller file still has the same duration, so trim a longer clip or post separate segments.' },
      { q: 'How do I keep WhatsApp from recompressing my MP4?', a: 'Attach the downloaded file as a Document. Sending through the photo and video picker lets WhatsApp process it as media.' },
      { q: 'Can I use this on a phone?', a: 'WebCodecs VideoEncoder works best in current desktop and Android Chrome, Edge and Brave. Safari and Firefox support is limited or varies by version and codec. The app checks browser support automatically. Keep the tab open; shorter clips use less mobile memory.' },
    ],
  },
  'compress-mov-to-mp4': {
    description: 'Convert a supported iPhone or Mac MOV to a smaller H.264 MP4 in your browser. Choose a quality preset or target size and keep the original on your device.',
    headline: 'Turn your MOV into a smaller MP4.',
    intro: 'Open an iPhone or Mac recording and export an H.264 MP4. The original stays on your device.',
    balanced: true, limits: [{ label: 'Under 20 MB', aimMB: 18 }],
    steps: ['Choose a MOV your browser can decode.', 'Leave Balanced MP4 selected, or switch to file size for Under 20 MB or Another size.', 'Download the MP4 and test it on the device that will play it.'],
    guidance: [
      ['MOV is a container', 'High resolution, high frame rates and high-bitrate formats such as ProRes can make Apple recordings large. MOV can also contain HEVC. A Windows or Android player needs the right decoder to play the video inside.'],
      ['Convert the footage, not the filename', 'Renaming .mov to .mp4 does not change the codec or reduce the size. The compressor decodes supported footage and encodes a new MP4 locally. H.264 is a good choice for sharing across devices.'],
    ],
    faqs: [
      { q: 'Can I convert every iPhone MOV?', a: 'Only if this browser and device can decode the source codec. If an HEVC or ProRes clip fails to open, try a compatible device or a desktop converter.' },
      { q: 'Which setting keeps more detail?', a: 'Start with Balanced MP4. Use the size target if an upload limit matters more. Encoding again can lose detail, so keep your original.' },
      { q: 'Why use H.264 instead of H.265?', a: 'H.264 MP4 works in more players. H.265 can save space but the recipient may need an extra decoder.' },
      { q: 'Does a large MOV need to upload first?', a: 'No. Your browser reads the local file. Device memory, disk space and codec support still limit which recordings will finish.' },
    ],
  },
  'private-video-compressor': {
    description: 'Compress private videos on your own device without uploading them. Choose a quality preset or target file size, then download the smaller MP4.',
    headline: 'Compress video without uploading.',
    intro: 'Make a smaller copy of client footage or a family video on your own device. There is no upload queue or cloud copy.',
    steps: ['Open the page and choose a local file.', 'Pick a quality or set a target file size.', 'Download the result and close the tab when finished.'],
    guidance: [
      ['What stays on your device?', 'The browser reads the video, encodes it with WebCodecs and prepares a local download. Video bytes do not go to a compression server. This saves upload time even when the original is several gigabytes.'],
      ['How to verify it never uploads', 'Open DevTools → Network before choosing a clip. Keep the log open through compression and download. You may see page assets and analytics requests. Inspect their payloads: none should contain your video bytes. Once the encoder has loaded, disconnect Wi-Fi and try another clip in the same tab.'],
    ],
    faqs: [
      { q: 'Is confidential footage stored in the cloud?', a: 'This compressor creates no server copy. Save the output to a local folder if you also want to avoid your device’s own cloud sync.' },
      { q: 'Can I compress offline?', a: 'Load the page and its encoder first. The encoder loads on demand, so opening the page alone may not fetch everything. Keep the tab open when testing offline.' },
      { q: 'Which browsers can encode video locally?', a: 'WebCodecs VideoEncoder works best in current desktop and Android Chrome, Edge and Brave. Safari and Firefox support is limited or varies by version and codec. The app checks browser support automatically; support alone does not guarantee a particular file will work.' },
      { q: 'What is the largest file I can compress?', a: 'There is no server upload allowance. Available memory and storage, clip duration and browser limits determine how large a file your device can process.' },
    ],
  },
};
