# Testing

Everything runs on your own computer: no cloud services, accounts or paid tools. The video tests use tiny clips in `e2e/fixtures/` (a few hundred KB each), so a full run downloads nothing.

## One-time setup

```bash
npm install
npx playwright install firefox webkit
```

Google Chrome must be installed: the main browser tests run in it, because Playwright's own Chromium has no H.264 encoder. The second command fetches Playwright's own Firefox and WebKit (about 520 MB on disk, in `%LOCALAPPDATA%\ms-playwright`), used only by `npm run test:cross`. Run it again after updating `@playwright/test`.

## Commands

| Command | What it runs | Time |
| --- | --- | --- |
| `npm run check` | Type check of every Astro and TypeScript file (`astro check`). The project has no separate linter; this and TypeScript's strict mode are its static checks | ~2 min |
| `npm test` | Unit tests (Vitest): the size and bitrate maths, formatting, translations, theme, the engine with a stand-in video library, and the `_headers` file | ~5 s |
| `npm run test:e2e` | Every browser test, in Chrome, Firefox and WebKit. Builds the site and serves it on port 4391 | ~22 min |
| `npm run test:cross` | Only the Firefox and WebKit tests | ~2 min |
| `npm run test:all` | Type check, unit tests, then every browser test | ~25 min |
| `npm run test:seo:update` | Rewrites the SEO baseline after a change you meant (see below) | ~1 min |
| `npm run test:live` | Smoke-tests the deployed site, including the headers only Cloudflare adds | ~2 min |

To run one file or one test: `npx playwright test e2e/state.e2e.ts`, or add `-g "keyboard"` to pick tests by name. `npx playwright show-report` opens the last run's report, with a trace of each failure.

Stop the dev server first (`npx astro dev stop`): Astro runs one dev or preview server per project, and the tests start their own.

## What is covered where

| Area | Files |
| --- | --- |
| Unit: maths, formatting, settings, translations, theme | `tests/*.test.ts` |
| Unit: the engine (cancel, failures, disk saving, sound) with a stand-in video library | `tests/engine.test.ts` |
| Unit: security and cache headers | `tests/headers.test.ts` |
| Full journeys: pick, compress, download, check the real file | `e2e/journey.e2e.ts`, `e2e/outputs.e2e.ts`, `e2e/discord.e2e.ts` |
| Settings reach the encoder; stale results; jobs that clash; odd file names; big files; recovery; Wake Lock; privacy and storage | `e2e/state.e2e.ts` |
| Bad files, bad sizes, double clicks, cancel, leaving mid-job, encoder failure, no WebCodecs, library that won't load | `e2e/errors.e2e.ts` |
| Many jobs in a row: memory, object URLs, long tasks | `e2e/repeat.e2e.ts` |
| Accessibility: axe-core on every page and every step in light and dark mode, keyboard-only use, visible focus, announcements, reduced motion | `e2e/a11y.e2e.ts` |
| Layout at 320, 375, 390, 768, 1024 and 1440 px, every step of the tool, the language menu, 200% text, theme switching | `e2e/layout.e2e.ts` |
| Phones and tablets (emulated in Chrome: screen size and touch, not the real device) | `e2e/mobile.e2e.ts` |
| SEO: recorded baseline of titles, descriptions, canonicals, hreflang, social tags, headings, links and structured data | `e2e/seo.e2e.ts` |
| Page health: status, metadata, internal links, console errors, outside requests, sitemap, robots, page weight | `e2e/smoke.e2e.ts` |
| Languages | `e2e/i18n.e2e.ts` |
| Firefox and WebKit | `e2e/cross-browser.e2e.ts` |
| The GPU resizer against the canvas one | `e2e/resize.e2e.ts` |
| The deployed site's headers | `e2e/headers.live.ts` (only in `test:live`) |

## The SEO baseline

`e2e/__snapshots__/seo.e2e.ts/seo-baseline.json` records, for every page in the sitemap and every error page, what search engines and link previews read: title, description, robots, canonical, hreflang links, Open Graph and Twitter tags, headings, links and structured data. Any change fails `e2e/seo.e2e.ts`, with a diff.

When a change is meant (a new page, a reworded title), run `npm run test:seo:update`, read the diff of `seo-baseline.json` in git, and commit it with the change.

## How failures are made on purpose

Tests that need something to go wrong do it through the real page, not a mocked app:

- `hookEncoder()` in `e2e/helpers.ts` slows the browser's video encoder down (so a job is still running when the test acts) or makes it throw.
- `recordEncoders()` records the setup the page hands the browser's encoders, which is what the person's settings become.
- Routes in Playwright hold back or block the video library's download.
- Init scripts remove browser features (WebCodecs, Wake Lock, idle callbacks, storage) to act like older or stricter browsers.

## What the automated tests can't tell you

- Real phones, real Safari and real Firefox installs: see [BROWSER-CHECKLIST.md](BROWSER-CHECKLIST.md). Playwright's WebKit for Windows has no WebCodecs, so it only checks the pages and the "can't compress" message. Playwright's Firefox compresses, but can't make AAC sound, so the test checks that the clip's own AAC sound is copied instead of becoming Opus.
- Picture quality. The tests check that outputs are valid, the right size and shape, and play from start to end, not how they look.
- Files of several GB. Memory limits and saving straight to disk are tested with stand-ins and small files.
- Cloudflare's own behaviour (headers, redirects, the 404 page in each folder): `npm run test:live` after a deploy.
