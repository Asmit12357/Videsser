# EZ Video Compressor

A free video compressor that runs entirely in the browser. Nothing is uploaded, there are no accounts and no database. Live at [ezvideocompressor.com](https://ezvideocompressor.com).

Built with [Astro](https://astro.build), [Tailwind CSS v4](https://tailwindcss.com) and [Mediabunny](https://mediabunny.dev), which drives the browser's own WebCodecs video encoder (hardware accelerated where the device has it). See [DESIGN.md](DESIGN.md) for the visual design.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Static build into `dist/` |
| `npm run build:pages` | Type-check, unit tests, then build. Cloudflare Pages runs this, so a failing check stops the deploy |
| `npm run preview` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright): builds the site, serves it on port 4329, compresses real clips in your installed Chrome and checks the downloaded files |
| `npm run test:live` | Smoke-tests the deployed site: page checks, one real compression, and Cloudflare's headers. Set `LIVE_URL` to check a `*.pages.dev` preview instead of ezvideocompressor.com |
| `npm run check` | Type-check Astro and TypeScript files |

Needs Node 22.12 or newer. The browser tests use the installed Google Chrome, because Playwright's own Chromium has no H.264. Their test clips are in `e2e/fixtures/`; `node e2e/fixtures/generate.ts` remakes them.

## How it fits together

```
src/lib/settings.ts   Types, presets, defaults, target-size maths
src/lib/plan.ts       Settings + source info -> output size, frame rate, bitrates (pure, tested)
src/lib/engine.ts     Reads the file and re-encodes it with Mediabunny (loaded on demand)
src/lib/support.ts    Feature detection (WebCodecs, H.265 encode)
src/lib/tool.ts       The tool's UI controller: states, events, progress, results
src/lib/format.ts     Byte, duration and percent formatting
src/lib/theme.ts      Light/dark choice: follows the device until the header button is used
src/components/Compressor.astro   Markup for every state of the tool
```

The tool is a small vanilla TypeScript island: `Compressor.astro` renders all five states (pick, settings, working, result, error) and `tool.ts` shows one at a time. The video library (~550 kB) is a separate chunk that loads when the browser is idle, not with the page.

## Deploying to Cloudflare Pages

| Setting | Value |
| --- | --- |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22` |

Every push to `master` deploys straight to production. The build command runs the type check and unit tests first, so a push that breaks them fails the build, and the last good version stays live. The browser tests don't run there, because they need a real Chrome that can encode video. Run `npm run test:e2e` before pushing, and `npm run test:live` after a deploy:

```bash
LIVE_URL=https://<project>.pages.dev npm run test:live
```

In PowerShell, set the address first: `$env:LIVE_URL = 'https://<project>.pages.dev'; npm run test:live`. Without `LIVE_URL` it checks ezvideocompressor.com.

Security and cache headers live in `public/_headers`. No special isolation headers are needed.

## Browser support

Compression needs WebCodecs. It has been tested in Chromium (Chrome and Edge). Safari and Firefox also ship WebCodecs but have not been tested yet, so check them before launch with [BROWSER-CHECKLIST.md](BROWSER-CHECKLIST.md). Browsers without it see a clear message instead of a broken tool. Input files can be MP4, MOV, MKV or WebM. Output is always MP4 (H.264, with audio re-encoded to about 96 kbps). AVI, WMV and FLV are not supported; the tool says so instead of failing silently. H.265 output is offered only on devices that can encode it.

## Notes for future work

- The first version used ffmpeg.wasm. In testing it was far too slow (about 5 minutes for 4 seconds of 720p) and its multi-thread build crashed, so it was replaced. If AVI/WMV/FLV support is ever needed, a server-side fallback would be the realistic route.
- Hardware encoders aim at a bitrate rather than an exact size, so "Hit a file size" lands at or a little under the target.
