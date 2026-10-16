import { defineConfig } from '@playwright/test';
import base from './playwright.config';

/**
 * Checks the deployed site rather than a local build: `npm run test:live`. Set LIVE_URL to check a
 * Cloudflare Pages preview (https://<hash>.<project>.pages.dev) before it goes to the real domain.
 */
const LIVE_URL = process.env.LIVE_URL ?? 'https://ezvideocompressor.com';

export default defineConfig({
  ...base,
  // The page checks, one real compression end to end, and the headers only Cloudflare serves.
  testMatch: ['**/smoke.e2e.ts', '**/journey.e2e.ts', '**/*.live.ts'],
  use: { ...base.use, baseURL: LIVE_URL },
  projects: base.projects!.filter((project) => project.name === 'desktop'),
  // Nothing to build or serve: the site is already out there.
  webServer: undefined,
});
