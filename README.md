# EZ Video Compressor

A free video compressor that runs entirely in the browser. Nothing is uploaded, there are no accounts and no database. Live at [ezvideocompressor.com](https://ezvideocompressor.com).

Built with [Astro](https://astro.build), [Tailwind CSS v4](https://tailwindcss.com) and [Mediabunny](https://mediabunny.dev), which drives the browser's own WebCodecs video encoder (hardware accelerated where the device has it). See [DESIGN.md](DESIGN.md) for the visual design.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Static build into `dist/` |
| `npm run build:pages` | Type-check, unit tests, then build. `npm run deploy` runs this first, so a failing check stops the upload |
| `npm run preview` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright): builds the site, serves it on port 4391, compresses real clips in your installed Chrome and checks the downloaded files. Also checks accessibility, layout, the SEO baseline, and Playwright's Firefox and WebKit |
| `npm run test:cross` | Only the Firefox and WebKit tests |
| `npm run test:all` | Type check, unit tests, then every browser test |
| `npm run test:seo:update` | Re-records the SEO baseline after a change to titles, descriptions, headings or links that you meant to make |
| `npm run test:live` | Smoke-tests the deployed site: page checks, one real compression, and Cloudflare's headers. Set `LIVE_URL` to check a `*.pages.dev` preview instead of ezvideocompressor.com |
| `npm run check` | Type-check Astro and TypeScript files |
| `npm run bench` | Times real compressions in your installed Chrome (1080p phone video at 30 and 60 fps, 4K, a screen recording) and shows them next to the last run's numbers. `-- 4k` picks clips by name, `-- --repeat=2` keeps the faster of two runs |

Needs Node 22.12 or newer. The browser tests use the installed Google Chrome, because Playwright's own Chromium has no H.264. Their test clips are in `e2e/fixtures/`; `node e2e/fixtures/generate.ts` remakes them. [TESTING.md](TESTING.md) explains the one-time setup and what each test file covers.

## How it fits together

```
src/lib/settings.ts   Types, presets, defaults, target-size maths
src/lib/plan.ts       Settings + source info -> output size, frame rate, bitrates (pure, tested)
src/lib/engine.ts     Reads the file and re-encodes it with Mediabunny (loaded on demand)
src/lib/resize.ts     Resizes and turns frames on the graphics chip with WebGL (about 5x faster for 4K)
bench/                The speed benchmark (npm run bench)
src/lib/support.ts    Feature detection (WebCodecs, H.265 encode)
src/lib/tool.ts       The tool's UI controller: states, events, progress, results
src/lib/format.ts     Byte, duration and percent formatting
src/lib/messages.ts   Every sentence the tool writes while it runs, in English (swapped on translated pages)
src/lib/theme.ts      Light/dark choice: follows the device until the header button is used
src/components/Compressor.astro   Markup for every state of the tool
```

The tool is a small vanilla TypeScript island: `Compressor.astro` renders all five states (pick, settings, working, result, error) and `tool.ts` shows one at a time. The video library (~550 kB) is a separate chunk that loads when the browser is idle, not with the page.

## Languages

The site is in English, Spanish, Japanese, French, German, Portuguese (Brazil), Korean and Italian, following Astro's [i18n recipe](https://docs.astro.build/en/recipes/i18n/). English keeps its addresses (`/`, `/about/`); every other language has its own folder (`/es/`, `/es/about/`).

```
src/i18n/languages.ts   The language list, addresses, hreflang and og:locale codes, which pages are translated
src/i18n/en.ts          Every word on the translated pages; es.ts, ja.ts, ... copy its shape exactly
src/components/pages/   One component per translated page, used by src/pages/x.astro (English) and src/pages/[lang]/x.astro
```

Home, How it works, About, Contact, the 404 page and the compressor itself are translated. Privacy, Terms and the Discord page are English only; their links say so in other languages. Every translated page lists all its copies with `hreflang` links (plus `x-default` for English), and the sitemap does the same. The header's globe button switches language. Each language's 404 page is built as `/<lang>/404.html`, so Pages shows it for missing addresses in that folder.

The translations were written for this site, not by a professional translator. A native speaker's read before launch is worth it. `npm test` checks that every language keeps the same sections, links and `{values}` as English.

## Deploying to Cloudflare Pages

The site is the Pages project `ezvideocompressor` (https://ezvideocompressor.pages.dev), uploaded from this computer rather than built from GitHub, so a push does not deploy. Log in once with `npx wrangler login`, then:

```bash
npm run deploy
```

It stops if any tracked file has uncommitted changes (and lists them), so you don't ship edits by accident. Then it runs the type check and unit tests, builds, and uploads `dist` to production. If the check or the tests fail, nothing is uploaded and the last good version stays live. The browser tests don't run there, because they need a real Chrome that can encode video. Run `npm run test:e2e` before deploying, and `npm run test:live` after:

```bash
LIVE_URL=https://ezvideocompressor.pages.dev npm run test:live
```

In PowerShell, set the address first: `$env:LIVE_URL = 'https://ezvideocompressor.pages.dev'; npm run test:live`. Without `LIVE_URL` it checks ezvideocompressor.com.

Security and cache headers live in `public/_headers`. No special isolation headers are needed.

Pages shows `404.html` for any address that doesn't exist, with a real 404 status. The site has no server code, so Pages never needs `500.html` itself. It's there for Cloudflare's custom error pages: once the domain is on Cloudflare, point the 5xx error page at `https://ezvideocompressor.com/500` (Pages answers `/500.html` with a redirect to `/500`). Both error pages are marked `noindex` and left out of the sitemap.

`robots.txt` is in `public/`. The sitemap is built at `/sitemap.xml` from `src/pages/sitemap.xml.ts`, which lists every page in `src/pages` except the error pages, plus every language's copy of the translated pages, so a new page is added to it automatically.

## Browser support

Compression needs WebCodecs. It has been tested in Chromium (Chrome and Edge). The automated tests also compress in Playwright's own build of Firefox, which can't make AAC. There AAC sound is copied as it is, even above 96 kbps (a size target takes the difference from the picture), so it still plays in QuickTime and the iPhone's Photos. Only sound that isn't AAC to begin with, or AAC too big for a small size target, comes out as Opus. Real Safari and Firefox installs have not been tested yet, so check them before launch with [BROWSER-CHECKLIST.md](BROWSER-CHECKLIST.md). Browsers without it see a clear message instead of a broken tool. Input files can be MP4, MOV, MKV or WebM. Output is always MP4 (H.264, with AAC audio: copied as it is when it's already 96 kbps or less, otherwise re-encoded to about 96 kbps). For speed, the tool picks the output size itself and there is no setting for it: 360p for most videos, 240p for Smallest file and for files over 500 MB or longer than 10 minutes, and up to 1080p for Best quality. Except at Best quality, faster video is brought down to 30 fps. Each video is encoded once, with no retries. AVI, WMV and FLV are not supported; the tool says so instead of failing silently. H.265 output is offered only on devices that can encode it.

## Notes for future work

- The first version used ffmpeg.wasm. In testing it was far too slow (about 5 minutes for 4 seconds of 720p) and its multi-thread build crashed, so it was replaced. If AVI/WMV/FLV support is ever needed, a server-side fallback would be the realistic route.
- Hardware encoders aim at a bitrate rather than an exact size, so "Hit a file size" lands at or a little under the target. Below about 0.04 bits per pixel per frame they can't get down to the bitrate on detailed video, so a tight target makes the picture smaller (240p, then 144p) instead of trying again. Very grainy or noisy video can still come out over the target; the page then says so and gives the size it reached.
- Speed, measured with `npm run bench` on a 2015 laptop (Intel HD 5500). Decoding runs at 200–800 fps, so the time goes on resizing and encoding. Mediabunny's canvas resizer managed 11 fps on 4K, so `src/lib/resize.ts` does it in WebGL (53 fps). Tried and dropped: two or three encoders at once (no gain: the chip's encoder was already the limit), mixing hardware and software encoders (slower), the encoder's real-time mode (no change), constant bitrate for size targets (no closer to the target), and letting Mediabunny queue 16 frames at the encoder instead of 4 (faster in an encoder-only test, but no difference in whole compressions). Timings on that laptop vary by about 15–20% from run to run, so compare changes with alternating runs. Rewriting the encoder in Rust or C++ would not help: in a browser it would run as WebAssembly on the CPU, without the graphics chip, like ffmpeg.wasm above. Run the benchmark on a newer computer before revisiting parallel encoding. What helps most is a smaller picture: a 20 s 1080p clip took 27.6 s at full size, 7.5 s at 360p and 6.9 s at 240p. Below 240p nothing more is gained, because reading the original sets the floor. Capping 60 fps video at 30 fps saved about 15% more.
