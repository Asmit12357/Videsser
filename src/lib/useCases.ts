import { planOutput } from './plan';
import { AUDIO_KBPS, DEFAULT_SETTINGS, planTargetBitrate } from './settings';
import { dict } from '../i18n';
import { HTML_LANG, localePath, type Lang, type ToolSlug } from '../i18n/languages';

export const tools = [
  { slug: 'discord-video-compressor', title: 'Discord video compressor', label: 'Discord' },
  { slug: 'email-video-compressor', title: 'Email Video Compressor', label: 'Email' },
  { slug: 'whatsapp-video-compressor', title: 'WhatsApp Video Compressor', label: 'WhatsApp' },
  { slug: 'compress-mov-to-mp4', title: 'Compress iPhone MOV to MP4 Online', label: 'MOV to MP4' },
  { slug: 'private-video-compressor', title: 'Private Video Compressor', label: 'Private compression' },
] satisfies { slug: ToolSlug; title: string; label: string }[];

export const englishOnlyTools = [
  { slug: 'compress-mp4', title: 'Compress MP4 Online Free, No Upload', label: 'Compress MP4' },
  { slug: 'compress-video-to-5mb', title: 'Compress Video to 5 MB Free', label: 'Compress to 5 MB', cap: 5 },
  { slug: 'compress-video-to-8mb', title: 'Compress Video to 8 MB Free', label: 'Compress to 8 MB', cap: 8 },
  { slug: 'compress-video-to-10mb', title: 'Compress Video to Under 10 MB', label: 'Compress to 10 MB', cap: 10 },
  { slug: 'compress-video-to-25mb', title: 'Compress Video to 25 MB Free', label: 'Compress to 25 MB' },
  { slug: 'compress-video-to-50mb', title: 'Compress Video to 50 MB Free', label: 'Compress to 50 MB', cap: 50 },
] as const;
// Keep the shared navigation stable. Show the full list on size-specific pages only.
export const featuredTools = englishOnlyTools.filter(({ slug }) =>
  ['compress-mp4', 'compress-video-to-10mb', 'compress-video-to-25mb'].includes(slug)
);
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
    description: 'Reduce MP4 file size in your browser for free. Choose a target for your upload limit or compare video quality settings. No upload, account or watermark.',
    headline: 'Make your MP4 smaller.',
    intro: 'Compress an MP4 on your device. Keep more detail for a presentation, make a smaller copy for chat or set a target for a form.',
    balanced: true,
    steps: ['Choose the original MP4 on your device.', 'Choose a quality preset or use Hit a file size for a specific limit. Keep H.264 for broad playback support.', 'Download the MP4 and compare a busy scene with the original. Check the file size before attaching it.'],
    reference: {
      caption: 'MP4 quality comparison for the same two-second test clip in Chromium',
      columns: ['Setting', 'Picture', 'File size'],
      rows: [
        ['Original', '1080p', '1.56 MB'],
        ['Balanced MP4', '360p', '132 KB'],
        ['Best quality', '1080p', '1.42 MB'],
      ],
    },
    guidance: [
      ['Which MP4 setting should I choose?', 'In the test above, Balanced MP4 reduced the file by about 92% and lowered the resolution. Best quality kept the 1080p dimensions and saved about 9%. These are decimal sizes for a synthetic animation. Your recording and browser will give different results.'],
      ['Why is my MP4 so large?', 'Multiply the average audio and video bitrate in megabits per second by the duration in seconds, then divide by eight to estimate megabytes. At 4 Mbps, a five-minute video takes about 150 MB.'],
      ['Keep text readable', 'Balanced usually reduces the picture to 360p. For small captions or slide decks, try Best quality and compare the same frame at full size.'],
    ],
    faqs: [
      { q: 'Can I compress MP4 without uploading it?', a: 'Yes. WebCodecs processes the video in your browser on your device.' },
      { q: 'Can I compress an MP4 to a specific size?', a: 'Yes. Enter your upload limit in the target finder and choose Use this target. The encoder estimates the output size. If it runs over, lower the target and try again from the original.' },
      { q: 'Why choose H.264?', a: 'Most phones, browsers and video players can play H.264 in an MP4 file.' },
      { q: 'Can I shrink an MP4 without losing quality?', a: 'Re-encoding can remove detail. Start with the original and compare the preview before sharing.' },
      { q: 'Why won’t my MP4 open?', a: 'MP4 is a container. Your browser needs a decoder for the video inside it. Try another device if the codec is unsupported.' },
      { q: 'Does the free version add a watermark?', a: 'No. You can download the compressed MP4 without a watermark or an account.' },
    ],
  },
  'compress-video-to-5mb': {
    description: 'Compress a video to under 5 MB for an application form. Make an MP4 in your browser for free and check the download against a strict 5,000,000-byte limit.',
    headline: 'Fit your clip under 5 MB.',
    intro: 'Submitting a video introduction? Start with the 4.5 MB target, then check the exact size of the MP4 before attaching it. Your video stays on this device.',
    limits: [{ label: 'Application form', limit: '5 MB', aimMB: 4.5 }],
    targetNote: 'The 4.5 MB setting aims for 4,718,592 bytes. Leave room for the encoder to vary.',
    steps: [
      'Check the form for a time limit and accepted formats. Choose the shortest take that answers the prompt.',
      'Keep the 4.5 MB target and H.264 for an MP4. Keep sound on if the reviewer needs to hear you.',
      'Download the file and use the size checker above. Play the last few seconds to make sure your answer is complete.',
    ],
    reference: {
      caption: 'Which files fit a strict 5 MB form?',
      columns: ['File size', 'Under 5 MB?', 'Next step'],
      rows: [
        ['4,900,000 bytes', 'Yes', 'Check the format and duration.'],
        ['5,000,000 bytes', 'Exactly at cap', 'Reduce it if the form says “under”.'],
        ['5,242,880 bytes', 'No', 'Try the 4.5 MB setting.'],
      ],
    },
    guidance: [
      ['A file can say 5 MB and still be too big', 'Some devices count 1,048,576 bytes per MB. A file shown as 5 MB that way is 242,880 bytes over a decimal 5 MB limit. Check the byte count before recording another take.'],
      ['Keep speech clear in a small file', 'For a one-minute introduction, set the phone down and use a plain background. Trim the moments when you reach for the camera in your editor. Less movement leaves more room for detail in your face.'],
    ],
    faqs: [
      { q: 'How do I compress a video to less than 5 MB?', a: 'Select your clip and keep the 4.5 MB setting. Compress, download and check the result. If it is still too large, choose Another size and try 4 MB from the original.' },
      { q: 'What if the 5 MB limit includes my résumé?', a: 'Subtract the other files first. A 1,000,000-byte PDF leaves 4,000,000 bytes for video. Try a 3.5 MB target and check the combined total.' },
      { q: 'Can a two-minute introduction fit?', a: 'The 4.5 MB target allows about 193 kbps for picture with 96 kbps audio over two minutes. Check facial detail and shorten the clip if you can.' },
      { q: 'Does this tool trim my video?', a: 'It keeps the duration. Cut unwanted footage in your phone or desktop editor before compressing.' },
      { q: 'Why did a form reject a file under 5 MB?', a: 'Check whether the form requires a particular codec, extension, duration or total size across attachments. Renaming a file does not change its format.' },
      { q: 'Should I compress an MP4 that already fits?', a: 'Keep the original if the form accepts it. Encoding again can soften the picture.' },
    ],
  },
  'compress-video-to-8mb': {
    description: 'Compress video to under 8 MB free in your browser. Compare sound on and off for short clips, export an MP4 and check the exact file size without uploading.',
    headline: 'Share a clip under 8 MB.',
    intro: 'Choose a 7 MB target for a short screen recording or chat attachment. If the clip explains itself, removing sound can leave more room for the picture.',
    limits: [{ label: 'Chat attachment', limit: '8 MB', aimMB: 7 }],
    targetNote: 'The 7 MB setting leaves space below 8,000,000 bytes. Check the saved MP4 before sending.',
    steps: [
      'Open your screen recording. If only one action matters, trim the recording to that step in your editor first.',
      'Keep the 7 MB target. For a silent demo, open More options and choose Remove the sound.',
      'Download the MP4. Check that the cursor and error message are visible at the size your recipient will see.',
    ],
    reference: {
      caption: 'Estimated video bitrate at the 7 MB target with 96 kbps audio or no sound',
      columns: ['Length', 'With audio', 'Muted'],
      rows: [30, 60, 120, 300, 360].map(seconds => {
        const rate = (audio: number) => {
          const plan = planTargetBitrate(7 * 1024 ** 2, seconds, audio);
          return plan.feasible ? plan.videoKbps.toLocaleString('en-US') + ' kbps' : 'Trim first';
        };
        return [seconds + ' sec', rate(AUDIO_KBPS), rate(0)];
      }),
    },
    guidance: [
      ['Decide whether to keep the sound', 'Keep narration when it explains a bug. For a silent walkthrough with an unused microphone track, removing it frees up to 96 kbps for the picture at this target. A video with no audio track already has that space.'],
      ['Make small text legible', 'Record just the app window and zoom in on the error before recording. Pause briefly on the message so a viewer can stop there and read it.'],
    ],
    faqs: [
      { q: 'How do I make an 8 MB MP4 for chat?', a: 'Use the 7 MB quick pick and H.264. Download the file and check that it is below 8,000,000 bytes before attaching it.' },
      { q: 'Is 8 MB the current Discord limit?', a: 'Check your upload dialog. Many accounts allow more than 8 MB. Use the largest size your destination accepts when detail matters.' },
      { q: 'Why can a muted clip be about the same size?', a: 'In target mode the compressor can use the freed audio budget for video. Choose a smaller target if you also need fewer bytes.' },
      { q: 'How long can a video under 8 MB be?', a: 'At the 7 MB target, five minutes with 96 kbps audio leaves only about 84 kbps for video. A shorter recording usually makes a much clearer demo.' },
      { q: 'Will muting change the original recording?', a: 'No. The downloaded copy has no sound when you select Remove the sound. Keep the source file if you might need the narration later.' },
      { q: 'Can I use this for a phone recording?', a: 'Yes, if the browser can decode the recording and encode the output. Keep the tab open until the download is ready.' },
    ],
  },
  'compress-video-to-50mb': {
    description: 'Compress a large video to under 50 MB free, without uploading it. See how duration affects resolution, save an MP4 and check the file against a 50 MB cap.',
    headline: 'Get under 50 MB.',
    intro: 'Start at 45 MB for a presentation, lecture or longer recording. Compare the estimates below before deciding whether to send the whole video or a shorter excerpt.',
    limits: [{ label: 'Large attachment', limit: '50 MB', aimMB: 45 }],
    targetNote: 'The 45 MB setting aims for about 47.2 million bytes. Verify the download against the 50 MB cap.',
    steps: [
      'Choose the original recording. Keep your device plugged in for a long export and leave the browser tab open.',
      'Use the 45 MB target. Keep narration for a lecture and compare the duration estimates with your recording.',
      'Download the MP4, check the byte count and play a slide with small labels. If text is hard to read, try a shorter excerpt.',
    ],
    reference: {
      caption: 'Automatic settings at a 45 MB target for a 300 MB, 1080p recording at 30 fps with 96 kbps audio',
      columns: ['Length', 'Picture', 'Video bitrate'],
      rows: [2, 5, 10, 15, 30].map(minutes => {
        const plan = planOutput({ ...DEFAULT_SETTINGS, mode: 'target', targetBytes: 45 * 1024 ** 2 }, {
          bytes: 300_000_000, durationSec: minutes * 60, width: 1920, height: 1080, fps: 30,
          hasAudio: true, audioBps: AUDIO_KBPS * 1000, videoBps: null,
        });
        return [minutes + ' min', plan.height + 'p', (plan.videoBps / 1000).toLocaleString('en-US') + ' kbps'];
      }),
    },
    guidance: [
      ['Check slides before sending a lecture', 'Automatic sizing favors speed. A recording longer than ten minutes starts at up to 240p and can shrink further. Send the original slide deck alongside the video if the platform allows it.'],
      ['Split by subject when the limit is per file', 'If two separate uploads are allowed, cut at a chapter break in your editor and compress each part from the original. If the cap covers the entire submission, splitting alone will not help.'],
    ],
    faqs: [
      { q: 'Can I compress a 100 MB or 500 MB video to 50 MB?', a: 'Try the 45 MB preset. Duration determines how much data is available per second. A short high-bitrate original is easier to shrink than a long lecture.' },
      { q: 'Can a 30-minute video fit under 50 MB?', a: 'The 45 MB target leaves about 96 kbps for video with 96 kbps audio over 30 minutes. Speech may carry the lesson, but small text will be hard to read.' },
      { q: 'Will the output stay at 1080p?', a: 'Automatic sizing reduces resolution. If viewers must read fine detail, share a link to the original or export a shorter segment at a higher resolution.' },
      { q: 'Why did I get a file much smaller than 45 MB?', a: 'A still slide or simple scene can take fewer bits to encode. The target is an estimate. Review the result before deciding to change settings.' },
      { q: 'How long will a 50 MB upload take?', a: 'At a steady 5 Mbps, 50 million bytes take about 80 seconds to send. Allow extra time for network overhead and processing.' },
      { q: 'What if my download exceeds 50 MB?', a: 'Choose Another size and try 42 MB from the original. If the tool shows a higher minimum, shorten the recording or share it by link.' },
    ],
  },
  'compress-video-to-10mb': {
    description: 'Compress a video to under 10 MB for free in your browser. Save an MP4 and check its exact size against a 10,000,000-byte upload limit. No watermark or sign-up.',
    headline: 'Fit your upload limit.',
    intro: 'Start with the 9.5 MB target, then check the MP4 before submitting your form. Your video stays on your device.',
    limits: [{ label: 'Web form', limit: '10 MB', aimMB: 9.5 }],
    targetNote: 'For a strict 10 MB limit, check the downloaded MP4 below. If it is too large, try 9 MB with the original video.',
    steps: [
      'Check whether the form accepts MP4 and whether the limit applies to one file or all attachments. Choose your original video.',
      'Keep the 9.5 MB preset for a single video. If other files share the limit, choose Another size and enter a smaller target.',
      'Download the MP4 and choose “Check a saved video” above. Play it once to check speech and small text before you submit.',
    ],
    reference: {
      caption: 'Three test videos compressed with the 9.5 MB preset',
      columns: ['Duration', 'Original', 'Saved MP4'],
      rows: [
        ['15 seconds', '15.63 MB', '5.77 MB'],
        ['1 minute', '61.28 MB', '9.19 MB'],
        ['2 minutes', '122.09 MB', '9.20 MB'],
      ],
    },
    guidance: [
      ['What changed in the test videos?', 'We compressed three lengths of the same synthetic 720p clip with audio in Chromium. The MP4s kept the full duration and frame rate of 30 fps at 360p. These sizes use 1,000,000 bytes per MB, as a form might. Your results depend on the footage and browser.'],
      ['When the form also needs a PDF', 'If the whole submission must fit under 10 MB and your PDF takes 2,000,000 bytes, the video needs to be smaller than 8,000,000 bytes. Try a 7 MB target, then check the two file sizes together.'],
      ['Keep a screen recording readable', 'Zoom in on the part of the screen you want to show before recording. Trim pauses in your editor so the compressor can spend more of the available bytes on each second of the demonstration.'],
    ],
    faqs: [
      { q: 'How do I reduce a video to under 10 MB?', a: 'Choose the original clip, keep the 9.5 MB preset and compress it. Check the downloaded MP4 against the limit. If it reaches 10,000,000 bytes or more, set the target to 9 MB and try again with the original clip.' },
      { q: 'Why does a form reject a file that says 10 MB?', a: 'A device may round the size down to 10 MB. Some devices also count 1,048,576 bytes per MB. A file marked 10 MB that way is 485,760 bytes over a 10,000,000-byte limit. If the file is already small enough, check the allowed format and duration.' },
      { q: 'Why is the target 9.5 MB?', a: 'This compressor counts 1,048,576 bytes per MB, so the 9.5 MB setting means 9,961,472 bytes. The encoder leaves extra room when calculating the bitrate, but the final size varies with the recording.' },
      { q: 'How long can a 10 MB video be?', a: 'There is no fixed duration. A two-minute video has about half as many bytes per second as a one-minute video at the same size. Check fine details such as captions in the preview.' },
      { q: 'Can I keep 1080p at 10 MB?', a: 'The file size preset usually reduces resolution to 360p or less. If the portal requires 1080p, try a shorter recording with Best quality and check both the resolution and file size.' },
      { q: 'Should I compress a 9 MB video?', a: 'If the original passes the size check and meets the form’s other requirements, submit it as it is to preserve detail.' },
    ],
  },
  'compress-video-to-25mb': {
    description: 'Compress a video under 25 MB for a form or email. Choose a direct upload or email target and download an MP4. Free, no upload or watermark.',
    headline: 'Fit a 25 MB limit.',
    intro: 'Uploading to a form? Start at 22 MB. Sending an email with a 25 MB message limit? Start at 16 MB to leave room for encoding.',
    limits: [{ label: 'Direct upload', limit: '25 MB', aimMB: 22 }, { label: 'Email attachment', aimMB: 16 }],
    targetNote: 'Check the downloaded file size before sending. For an email with other attachments, follow the calculator link below.',
    steps: ['Choose the original clip so you start with the most detail.', 'Choose Direct upload for a file limit or Email attachment for a whole-message limit.', 'Check the MP4 size in bytes. For a strict 25 MB form, keep it below 25,000,000 bytes.'],
    reference: {
      caption: 'Which size should I choose for a 25 MB limit?',
      columns: ['Destination', 'Target', 'Estimated size'],
      rows: [
        ['Upload form', '22 MB', 'About 23.1 million bytes for the MP4 alone.'],
        ['Email', '16 MB', 'About 23 million bytes after email encoding.'],
        ['Two videos by email', '8 MB each', 'About 23 million bytes together after encoding.'],
      ],
    },
    guidance: [
      ['Check what the limit covers', 'The compressor counts 1,048,576 bytes per MB. A form may count only 1,000,000. Aim below the limit because the encoder can also overshoot the target.'],
      ['Keep text readable', 'If slides or captions blur, trim pauses from the original and try again at the same target. A shorter clip gives the encoder more bits per second.'],
    ],
    faqs: [
      { q: 'Why might a 24 MB video exceed a 25 MB limit?', a: 'A 24 MB target here means 25,165,824 bytes. A form that allows 25,000,000 bytes can reject it. Start with the 22 MB preset instead.' },
      { q: 'Can I attach a 25 MB video to an email?', a: 'A server with a 25 MB limit for the entire message may reject it. A 25 MB file takes about 34 MB once Base64 encoding and line breaks are included.' },
      { q: 'Is the final file guaranteed to be under 25 MB?', a: 'No. Check the downloaded size and lower the target if necessary. Video length, motion and audio affect the result.' },
      { q: 'How do I fit two clips in one email?', a: 'For a 25 MB message with no other attachments, try 8 MB per video. Adjust the split if one clip is much longer.' },
      { q: 'Will the video get shorter?', a: 'Compression keeps the duration. Trim the original first if you want to remove sections.' },
      { q: 'Does the compressor send my video?', a: 'No. It processes the video locally. You choose where to send the downloaded MP4.' },
    ],
  },
  'email-video-compressor': {
    description: 'Compress video for email in your browser. Estimate a size for Gmail or Outlook, account for other attachments and download an MP4 without uploading it.',
    headline: 'Make your video fit.',
    intro: 'Make an MP4 for Gmail or Outlook without uploading your video. Sending photos or a PDF too? Leave room for them before you compress.',
    limits: [{ label: 'Larger message', limit: '25 MB', aimMB: 16 }, { label: 'Smaller message', limit: '20 MB', aimMB: 13 }],
    targetNote: 'These estimates allow for email encoding. Use the calculator below if you are also sending photos or documents.',
    steps: ['Open the original video on your phone or computer.', 'Choose the limit your mail service gives you, or use the calculator to set a custom target.', 'Download the MP4. Check its size and play it once before attaching it in your mail app.'],
    guidance: [
      ['When Gmail inserts a Drive link', 'Check the total size of all attachments in your draft. Remove any duplicates, then try the smaller MP4. Sharing a link may keep more detail in a long video.'],
      ['When Outlook rejects an attachment', 'Check the limit for your account and the receiving server. A workplace can set a smaller limit. Use the lower number in the calculator.'],
    ],
    faqs: [
      { q: 'How small should a video be for email?', a: 'If the entire message must fit within 25 MB, start with a 16 MB target. For a 20 MB message, try 13 MB. Lower the target if you attach other files.' },
      { q: 'Why is my video bigger after I attach it?', a: 'Mail software commonly converts binary files to Base64 text. That adds about a third to the file size before line breaks, message text and headers.' },
      { q: 'What if I need to send two videos?', a: 'Divide the suggested target between the clips. With a 16 MB total, two similar clips can use 8 MB each.' },
      { q: 'Can this tool see my attachment or send my email?', a: 'The video is compressed on your device. You download the result and attach it in your own mail app.' },
    ],
  },
  'whatsapp-video-compressor': {
    description: 'Compress video for WhatsApp on your phone or computer. Compare upload times for 15 MB and 60 MB MP4s and see when to send a video as a document.',
    headline: 'Send a smaller video.',
    intro: 'Try 15 MB for a quick send or 60 MB for more detail. Download the MP4, then share it from WhatsApp. Your clip stays on your device while it compresses.',
    limits: [{ label: 'More detail', aimMB: 60 }, { label: 'Faster upload', aimMB: 15 }],
    targetNote: 'Use the limit shown in your chat. If the file is already smaller than your target, send the original or select a lower size.',
    steps: ['Open your original clip in a supported browser. Keep the tab open during compression.', 'Choose Faster upload for mobile data or More detail for longer clips. If WhatsApp shows a smaller limit, choose Another size.', 'Download the MP4 and check the sound and picture. In the chat, use the media picker for playback or attach the file as a document.'],
    guidance: [
      ['Keep the original when detail matters', 'For a screen recording with tiny text, first try sending the original file as a document. If you need a smaller copy, trim any idle time before compressing. Check a frame with small text in the downloaded MP4.'],
      ['Why a smaller video can still fail', 'A size warning and a duration warning have different fixes. For a file size warning, lower the MB target. For a Status length warning, trim the clip in your photos app or share shorter segments.'],
    ],
    faqs: [
      { q: 'How do I send a large video on WhatsApp without losing quality?', a: 'If the original fits the document limit, open the chat, tap the attachment or plus button, choose Document and select the original file. Compressing the video first can remove detail.' },
      { q: 'How small should I make a video for WhatsApp?', a: 'Try 15 MB if you need a faster upload. Use 60 MB for a longer clip when your chat allows it. These are suggested targets. Check the actual file size before sending.' },
      { q: 'Will compression make a video short enough for WhatsApp Status?', a: 'No. The MP4 keeps the duration of the original. Trim the video to the length shown in your Status editor.' },
      { q: 'Can I compress a video on my phone?', a: 'Yes, if the browser supports your video and the required encoding tools. Keep this tab open. If the browser reports an unsupported codec, try a recent version of Chrome or Edge on a computer.' },
    ],
  },
  'compress-mov-to-mp4': {
    description: 'Convert and compress iPhone or Mac MOV videos to MP4 without uploading. Check H.264 and HEVC support, choose a smaller file size and save a local copy.',
    headline: 'Shrink a MOV for sharing.',
    intro: 'Open a supported MOV from your iPhone or Mac and save an H.264 MP4 for sharing. Your browser processes the recording on this device.',
    balanced: true, limits: [{ label: 'Under 20 MB', aimMB: 18 }],
    steps: ['Choose a MOV your browser can decode.', 'Leave Balanced MP4 selected, or switch to file size for Under 20 MB or Another size.', 'Download the MP4 and test it on the device that will play it.'],
    reference: {
      caption: 'MOV to MP4 conversion test with a two-second 360p clip in Chromium',
      columns: ['Setting', 'Format', 'File size'],
      rows: [
        ['Original', 'MOV', '416 KB'],
        ['Balanced MP4', 'MP4', '160 KB'],
        ['Best quality', 'MP4', '211 KB'],
      ],
    },
    guidance: [
      ['What changed in the conversion?', 'Both exports kept the 360p dimensions, H.264 video and AAC audio. Re-encoding reduced the file size. These examples use decimal sizes from a synthetic clip. Converting efficient HEVC footage to H.264 can make the MP4 larger. If that happens, try Hit a file size with a target below the original size.'],
      ['MOV is a container', 'High resolution, high frame rates and high-bitrate formats such as ProRes can make Apple recordings large. MOV can also contain HEVC. A Windows or Android player needs the right decoder to play the video inside.'],
      ['Convert the footage, not the filename', 'Renaming .mov to .mp4 does not change the codec or reduce the size. The compressor decodes supported footage and encodes a new MP4 locally. H.264 is a good choice for sharing across devices.'],
    ],
    faqs: [
      { q: 'Can I convert every iPhone MOV?', a: 'Only if this browser and device can decode the source codec. If an HEVC or ProRes clip fails to open, try a compatible device or a desktop converter.' },
      { q: 'Which setting keeps more detail?', a: 'Choose Best quality for more detail. Use the size target if an upload limit matters more. Encoding again can lose detail, so keep your original.' },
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
