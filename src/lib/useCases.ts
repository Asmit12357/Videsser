import { dict } from '../i18n';
import { HTML_LANG, localePath, type Lang, type ToolSlug } from '../i18n/languages';

export const tools = [
  { slug: 'discord-video-compressor', title: 'Discord video compressor', label: 'Discord' },
  { slug: 'email-video-compressor', title: 'Email Video Compressor', label: 'Email' },
  { slug: 'whatsapp-video-compressor', title: 'WhatsApp Video Compressor', label: 'WhatsApp' },
  { slug: 'compress-mov-to-mp4', title: 'Compress MOV to MP4', label: 'MOV to MP4' },
  { slug: 'private-video-compressor', title: 'Private Video Compressor', label: 'Private compression' },
] satisfies { slug: ToolSlug; title: string; label: string }[];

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
  steps: [string, string, string];
  guidance: [string, string][];
  faqs: FAQ[];
}
export const pages: Record<string, UseCase> = {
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
