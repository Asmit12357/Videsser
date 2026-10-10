import { defineConfig, devices } from '@playwright/test';

/** Not 4321/4322, which the dev and preview servers use, so a test run can't collide with them. */
const PORT = 4329;

export default defineConfig({
  testDir: 'e2e',
  // `.e2e.ts`, so Vitest (which collects *.test.ts and *.spec.ts) leaves these files alone.
  testMatch: '**/*.e2e.ts',
  timeout: 120_000,
  expect: { timeout: 15_000 },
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
      testIgnore: '**/mobile.e2e.ts',
      // Playwright's own Chromium has no H.264, so tests run in the installed Chrome, like visitors do.
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    {
      name: 'mobile',
      testMatch: '**/mobile.e2e.ts',
      use: { ...devices['Pixel 7'], channel: 'chrome' },
    },
  ],
  webServer: {
    // Tests run against the production build, as Cloudflare Pages serves it.
    command: `npm run build && npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
