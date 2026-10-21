import { defineConfig, devices } from '@playwright/test';

/**
 * Not 4321/4322, which the dev and preview servers use, nor 4329, which another project on this computer
 * previews on. A test run must never collide with them.
 */
const PORT = 4391;

export default defineConfig({
  testDir: 'e2e',
  // `.e2e.ts`, so Vitest (which collects *.test.ts and *.spec.ts) leaves these files alone.
  testMatch: '**/*.e2e.ts',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  // Recorded baselines (the SEO details) are the same on every computer, so no platform in the name.
  snapshotPathTemplate: '{testDir}/__snapshots__/{testFilePath}/{arg}{ext}',
  // Compressions share the computer's video encoder, so two at a time keeps runs steady.
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Traces include a screenshot of every step. Video recording would need an extra ffmpeg download.
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: ['**/mobile.e2e.ts', '**/cross-browser.e2e.ts'],
      // Playwright's own Chromium has no H.264, so tests run in the installed Chrome, like visitors do.
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    {
      name: 'mobile',
      testMatch: '**/mobile.e2e.ts',
      use: { ...devices['Pixel 7'], channel: 'chrome' },
    },
    // Playwright's own builds of the other two engines (npx playwright install firefox webkit).
    // `astro preview` listens on IPv6 only ([::1]), and Firefox sometimes tries "localhost" over IPv4
    // and is refused, so these go to [::1] directly. It is still a secure context, which WebCodecs needs.
    {
      name: 'firefox',
      testMatch: '**/cross-browser.e2e.ts',
      use: { ...devices['Desktop Firefox'], baseURL: `http://[::1]:${PORT}` },
    },
    {
      name: 'webkit',
      testMatch: '**/cross-browser.e2e.ts',
      use: { ...devices['Desktop Safari'], baseURL: `http://[::1]:${PORT}` },
    },
  ],
  webServer: {
    // Tests run against the production build, as Cloudflare Pages serves it.
    command: `npm run build && npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    // Never reuse a server that is already running: on a busy port it may be a different site, and every
    // test would then fail for the wrong reason. A busy port stops the run with a clear error instead.
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
