import { expect, test } from '@playwright/test';

// Cloudflare Pages applies public/_headers; `astro preview` doesn't, so this runs only in `npm run test:live`.

test('every page carries the security headers', async ({ request }) => {
  for (const path of ['/', '/how-it-works/', '/privacy/', '/no-such-page']) {
    const headers = (await request.get(path)).headers();
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy'], path).toBe('camera=(), microphone=(), geolocation=()');
    expect(headers['x-frame-options'], path).toBe('DENY');
    expect(headers['content-security-policy'], path).toBe("frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
  }
});

test('built files are cached for a year, and pages are not', async ({ page, request }) => {
  const assets: string[] = [];
  page.on('response', (response) => {
    if (new URL(response.url()).pathname.startsWith('/_astro/')) assets.push(response.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(assets.length).toBeGreaterThan(0);
  for (const url of assets) {
    expect((await request.get(url)).headers()['cache-control'], url).toBe('public, max-age=31536000, immutable');
  }
  // A page cached for a year would hide every later deploy from returning visitors.
  expect((await request.get('/')).headers()['cache-control'] ?? '').not.toContain('immutable');
});
