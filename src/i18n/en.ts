import { MESSAGES_EN } from '../lib/messages';

/**
 * Every word on the translated pages, in English. The other languages copy this shape exactly
 * (`satisfies Dict` checks it). In page text, **bold** starts a list item and [words](/page) is a
 * link; links to translated pages follow the reader's language (see rich.ts). {name} is filled in.
 */
const en = {
  layout: {
    skip: 'Skip to content',
    mainNav: 'Main',
    footerNav: 'Footer',
    howItWorks: 'How it works',
    privacy: 'Privacy',
    darkMode: 'Dark mode',
    language: 'Language',
    footerNote: 'Videos are compressed on your device and never uploaded.',
    footerHowItWorks: 'How it works',
    footerAbout: 'About us',
    footerContact: 'Contact us',
    footerPrivacy: 'Privacy policy',
    footerTerms: 'Terms and conditions',
    ogImageAlt: 'EZ Video Compressor: a free online video compressor that runs in your browser',
  },

  tool: {
    dropHere: 'Drop a video here',
    chooseVideo: 'Choose a video',
    orChoose: 'or [choose a file] from your device',
    tapToPick: 'Tap here to pick one from your [photos or files]',
    formats: 'Works with MP4, MOV, MKV and WebM.',
    paste: 'You can also paste a video.',
    changeVideo: 'Change video',
    howShrink: 'How should we shrink it?',
    pickQuality: 'Pick a quality',
    hitSize: 'Hit a file size',
    presets: {
      small: { label: 'Smallest file', blurb: 'Biggest savings, softer picture' },
      balanced: { label: 'Balanced', blurb: 'Great for sharing and uploads' },
      high: { label: 'Best quality', blurb: 'Looks the same, still smaller' },
    },
    whereGoing: 'Where is it going?',
    limitLine: '{limit} limit, aims for {aim} MB',
    anotherSize: 'Another size',
    anotherSizeHint: 'Type the size you need below',
    aimFor: 'Aim for about',
    unit: 'Unit',
    moreOptions: 'More options',
    videoFormat: 'Video format',
    h264Note: 'plays everywhere',
    h265Note: "smaller files, but some players can't open it",
    setQuality: 'Set the quality myself',
    qualityLevel: 'Quality level',
    frameRate: 'Frame rate',
    automatic: 'Automatic',
    upTo30: 'Up to 30 fps',
    upTo24: 'Up to 24 fps',
    removeSound: 'Remove the sound',
    compress: 'Compress video',
    progress: 'Compression progress',
    working: 'Compressing your video',
    keepOpen: 'Keep this tab open. Your video stays on your device the whole time.',
    cancel: 'Cancel',
    sizeCompared: 'Original and compressed size compared',
    original: 'Original',
    compressed: 'Compressed',
    changeSettings: 'Change settings',
    compressAnother: 'Compress another',
    failed: "That didn't work",
    tryAgain: 'Try again',
    chooseAnother: 'Choose another video',
  },

  messages: MESSAGES_EN,

  home: {
    title: 'Video Compressor: Free Online, No Sign-up, No Watermark',
    description:
      'Free online video compressor that runs in your browser: your video never leaves your device. Shrink MP4, MOV, MKV and WebM to any size, like 8MB for Discord.',
    schemaDescription:
      'Free online video compressor that runs in your browser. Shrink videos to any size, such as 8 MB for Discord. Nothing is uploaded, and there is no sign-up or watermark.',
    heroAria: 'Compress a video',
    heroLabel: 'Free online video compressor',
    heroTitle: 'Make big videos small.',
    heroIntro:
      'Compress video right in your browser, for Discord, email or anywhere with a size limit. Nothing you upload is stored, and there is no sign-up or watermark.',
    stepsTitle: 'Three steps. No account.',
    steps: [
      { title: 'Add your video', body: 'Drop it in, paste it, or choose a file. It opens right here in your browser.' },
      { title: 'Choose how small', body: 'Pick a quality, or tell us the file size you need.' },
      { title: 'Download it', body: 'Check the preview and the new size, then save the smaller video.' },
    ],
    whyTitle: 'Made for people who just want a smaller file.',
    features: [
      {
        title: 'Your video stays on your device',
        body: 'Compression runs inside your browser, so there is no upload. Nothing is sent to a server, stored, or seen by anyone else.',
      },
      {
        title: 'No size cap from us',
        body: "Many online tools stop at a few hundred megabytes unless you pay. We don't set a limit. Your device's memory is the only one.",
      },
      {
        title: 'Free, with no watermark',
        body: 'No account, no trial, no logo stamped on your video.',
      },
      {
        title: 'You choose the trade-off',
        body: 'Pick a quality, aim for a file size, or change the format and frame rate.',
      },
    ],
    guideTitle: 'A free video compressor that works in your browser.',
    guide: [
      {
        title: 'What a video compressor does',
        body: [
          'A video compressor makes a video file smaller, so it is quicker to send, upload and store. Phone cameras record at very high bitrates, so a one-minute clip can easily pass 100 MB. Most of that data is detail you will never notice on a phone screen or in a chat window. Compression re-encodes the video more efficiently: it keeps the picture you see and drops the data you don’t.',
          'EZ Video Compressor does this on your own device. Add a video, choose how small you want it, and download the result as an MP4. There is nothing to install and no account to make.',
        ],
      },
      {
        title: 'A free online video compressor with no upload',
        body: [
          'Most online video compressors upload your file to a server, compress it there, and make you download it again. That means waiting for the upload, sometimes waiting in a queue, and trusting someone else’s server with your footage. Free plans often add a size limit, a daily limit or a watermark to push you towards paying.',
          'This free video compressor works differently. The page loads once, and then your browser does the work with the video encoder built into your device, using its graphics hardware where it can. Your video never leaves your computer or phone, which makes it a good fit for family clips, work recordings and anything you would rather keep to yourself. There is no watermark and no sign-up, and we don’t cap the file size. Your device’s memory is the only limit.',
          'It is free for real, too, with no paid plan and no trial. Your own device does the compressing, so there is no server bill per video for us to pass on to you.',
        ],
      },
      {
        title: 'A video compressor for Discord',
        body: [
          'Discord limits how big a file you can send without Nitro. Since August 2026 the free limit is 20 MB per file. Before that it was 10 MB, and for years it was 8 MB, which is why so many guides still talk about an 8MB video compressor. When a clip is too big, Discord refuses it and suggests upgrading.',
          'To use this as a Discord video compressor, choose “Hit a file size” and type the size you need. About 19 MB keeps you safely under the current free limit. Type 8 MB if you want a file that also fits older limits or a server’s own rules. The compressor works out the bitrate from the length of your video, and the result lands at or a little under the size you asked for.',
          'The same approach works for any site with an upload cap, such as email attachments, forms, chat apps and course portals.',
          'Sending to Discord? Our [Discord video compressor](/discord-video-compressor/) has one-click sizes for free and Nitro Basic accounts.',
        ],
      },
      {
        title: 'How to get the best result',
        body: [
          'Start with Balanced. It is fast and makes a big difference to the file size. Use Best quality for videos you want to keep, and Smallest file when size matters more than detail.',
          'Screen recordings and talking-head videos shrink well at a lower frame rate, and if a clip doesn’t need sound, removing it saves a little more.',
          'Before you download, check the preview and the new size. If it’s not small enough, go back and try a stronger setting. Your original file is never changed.',
        ],
      },
      {
        title: 'Formats and devices',
        body: [
          'You can add MP4, MOV, MKV and WebM files, which covers video from iPhones, Android phones, screen recorders, cameras and most downloads. The compressed file is always an MP4 with H.264 video, which plays almost everywhere: Windows, Mac, iPhone, Android, Discord, WhatsApp and social media. If your device can make H.265 video, you will also see that option for even smaller files, though some players can’t open H.265. Older formats such as AVI, WMV and FLV are not supported yet.',
          'The compressor uses WebCodecs, a feature of modern browsers, and works best in Chrome and Edge. If your browser can’t compress video, the page tells you so up front instead of failing halfway.',
        ],
      },
      {
        title: 'Why use EZ Video Compressor',
        body: [
          'When you just need a smaller file, a video compressor shouldn’t ask for an account, an upload or a subscription. EZ Video Compressor is a free video compressor online that keeps your video private, lets you aim for an exact size, and gives you a clean MP4 with no watermark. Drop a video in at the top of this page to try it.',
        ],
      },
    ],
    faqTitle: 'Video compressor FAQ',
    faqs: [
      {
        q: 'What is a video compressor?',
        a: 'A video compressor is a tool that makes video files smaller. It re-encodes the video more efficiently, so the file takes less space while looking much the same. EZ Video Compressor is a free one that runs in your web browser, with nothing to install.',
      },
      {
        q: 'What does a video compressor do?',
        a: 'It lowers the amount of data used for each second of video, and can also lower the resolution or frame rate. That turns a large file into a smaller one that is quicker to upload, send by email or chat, and store on your phone or computer.',
      },
      {
        q: 'What is the best free video compressor?',
        a: 'The best one is the one that gets your file small enough without spoiling it, and without catches. EZ Video Compressor is free, adds no watermark, needs no account, sets no size limit and never uploads your video, because it compresses on your own device. You can aim for an exact file size, which most free tools can’t do.',
      },
      {
        q: 'How do I use this video compressor, step by step?',
        a: '1. Drop your video onto the box at the top of this page, paste it, or click "choose a file". 2. Pick a quality (Smallest file, Balanced or Best quality), or choose "Hit a file size" and type the size you need. 3. Click "Compress video" and wait for the progress bar to finish. 4. Check the preview and the new size, then download your smaller MP4.',
      },
      {
        q: 'How do I compress a video?',
        a: 'Open a video compressor such as this one, add your video, choose how small you want it, and save the result. Here you can pick a quality level or type a target size in MB. A short clip takes seconds and a long 4K video can take a few minutes, depending on your device.',
      },
      {
        q: 'Is this video compressor really free?',
        a: 'Yes. EZ Video Compressor is completely free, with no paid plan, no trial and no limit on how many videos you compress. Your own device does the work, so there is no server cost per video for us to pass on to you.',
      },
      {
        q: 'Is there a free video compressor with no watermark?',
        a: 'Yes, this one. EZ Video Compressor never adds a watermark or logo to your video, and you don’t need to sign up. The file you download is just your video, smaller.',
      },
      {
        q: 'Can I use this video compressor for Discord?',
        a: 'Yes. Choose "Hit a file size" and type a size just under your Discord upload limit, such as 19 MB for the 20 MB free limit, or 8 MB to fit older limits. The result lands at or a little under the size you typed, so Discord will accept it.',
      },
      {
        q: 'Does compressing a video reduce quality?',
        a: 'A little, but often not so you would notice. The Best quality setting is meant to look the same to most people while still saving space. Balanced suits sharing, and Smallest file saves the most but looks softer. The smaller you make a long video, the more detail it loses, so lowering the resolution often looks better than squeezing a large picture into a tiny file.',
      },
    ],
  },

  howItWorks: {
    title: 'How It Works | EZ Video Compressor',
    description:
      'Learn how EZ Video Compressor shrinks videos inside your browser, what each setting does, and how to get the smallest file.',
    h1: 'How it works',
    intro: 'Your own device does the work. No server involved.',
    sections: [
      {
        title: 'On your device',
        blocks: [
          "Modern browsers can read, decode and encode video on their own, using your computer's dedicated video hardware where it has some. EZ Video Compressor uses that built-in ability. When you add a video, it is read straight from your disk, re-encoded at the size and quality you chose, and handed back for you to download. There is nothing to install and nothing to wait for from a server.",
        ],
      },
      {
        title: 'What the settings do',
        blocks: [
          [
            '**Smallest file, Balanced, Best quality.** These set how much detail the encoder may throw away. Smallest saves the most space and looks softer. Best quality looks near-identical for most videos.',
            '**Hit a file size.** Tell us how big the result should be, such as 25 MB for an email. We work out the quality needed to land close to that. Results usually come in a little under the target.',
            '**More options.** Cap the frame rate, remove the sound, or set the quality level yourself. On devices that can create H.265 video, you can also choose it for smaller files.',
          ],
        ],
      },
      {
        title: 'Getting the smallest file',
        blocks: [
          [
            "Remove the sound if you don't need it.",
            'Cap the frame rate at 30 fps for footage shot at 60.',
            'Try Smallest file, and only go up if the picture looks too soft.',
          ],
        ],
      },
      {
        title: 'Limits worth knowing',
        blocks: [
          [
            "Compressing uses your device's memory and video hardware. Long or very large videos can take a while, and on phones very large files may not finish.",
            'Keep the tab open while it works. Closing it stops the job.',
            'The output is always an MP4, and we read MP4, MOV, MKV and WebM files. Older formats such as AVI, WMV and FLV are not supported yet.',
            "If a video is already highly compressed, the result may not be smaller, and we'll tell you.",
          ],
        ],
      },
    ],
    outro: 'Ready to try it? [Compress a video](/).',
  },

  about: {
    title: 'About Us | EZ Video Compressor',
    description:
      'Why EZ Video Compressor exists: a free, private video compressor that works in your browser, with no upload, no sign-up and no watermark.',
    h1: 'About us',
    intro: 'EZ Video Compressor makes big videos small, quickly and privately, right in your browser.',
    sections: [
      {
        title: 'Why we built it',
        blocks: [
          "Videos keep getting bigger, and the places we send them still have limits: Discord, email, forms and chat apps. Most online compressors solve that by uploading your video to their servers, then making you wait, sign up, or accept a watermark. We thought a personal video shouldn't have to leave your device just to get smaller.",
        ],
      },
      {
        title: 'What makes it different',
        blocks: [
          [
            '**Private.** Your video is compressed on your own device and never uploaded.',
            '**Free.** No sign-up, no watermark and no limits on how many videos you compress.',
            "**Fast.** It uses your device's own video hardware, with nothing to upload or download first.",
            '**Simple.** Pick a quality, or type the file size you need, and download an MP4 that plays everywhere.',
          ],
        ],
      },
      {
        title: 'How it works',
        blocks: [
          'Modern browsers can read and encode video on their own. EZ Video Compressor puts that ability behind a few simple choices. Read [how it works](/how-it-works/) for the details, or see our [privacy policy](/privacy/).',
        ],
      },
      {
        title: 'Get in touch',
        blocks: ["We'd love to hear what works and what doesn't. [Contact us](/contact/) with questions, bug reports or ideas."],
      },
    ],
    cta: 'Compress a video',
  },

  contact: {
    title: 'Contact Us | EZ Video Compressor',
    description: 'Contact EZ Video Compressor by email with questions, bug reports or ideas for the free online video compressor.',
    h1: 'Contact us',
    intro: 'Found a bug, have an idea, or a question about privacy? Send us an email.',
    emailUs: 'Email us',
    orWrite: 'or write to {email}',
    sections: [
      {
        title: 'Reporting a problem',
        blocks: [
          'These details help us find the cause quickly:',
          [
            'your device and browser, for example "iPhone 15, Safari" or "Windows laptop, Chrome";',
            'the video\'s format, size and length, for example "MOV, 1.2 GB, 8 minutes";',
            'the settings you chose, and the message you saw, if any.',
          ],
          "There's no need to attach the video itself. We never see the videos you compress, and we'd rather keep it that way.",
        ],
      },
      {
        title: 'Before you write',
        blocks: [
          '[How it works](/how-it-works/) explains each setting and how to get the smallest file, and the questions at the bottom of the [home page](/) cover the common ones.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Page not found | EZ Video Compressor',
    description: "This page doesn't exist. Compress a video from the home page instead.",
    label: 'Error 404',
    h1: "This page doesn't exist.",
    body: 'The link may be old or mistyped. The compressor is on the home page.',
    cta: 'Compress a video',
  },
};

/** A section of a text page: a string is a paragraph, a list of strings is a bulleted list. */
export type Block = string | string[];
export type Dict = Omit<typeof en, 'howItWorks' | 'about' | 'contact'> & {
  howItWorks: Omit<typeof en.howItWorks, 'sections'> & { sections: { title: string; blocks: Block[] }[] };
  about: Omit<typeof en.about, 'sections'> & { sections: { title: string; blocks: Block[] }[] };
  contact: Omit<typeof en.contact, 'sections'> & { sections: { title: string; blocks: Block[] }[] };
};

export default en satisfies Dict;
