import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Cloudflare Pages applies public/_headers, but `astro preview` doesn't, so the browser tests can't
// see them. This reads the file the way Pages does; e2e/headers.live.ts checks the deployed site.

/** { "/*": { "x-content-type-options": "nosniff", ... }, ... } */
function readHeaders(text: string): Record<string, Record<string, string>> {
  const rules: Record<string, Record<string, string>> = {};
  let current: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = rules[line.trim()] = {};
      continue;
    }
    const colon = line.indexOf(':');
    current[line.slice(0, colon).trim().toLowerCase()] = line.slice(colon + 1).trim();
  }
  return rules;
}

const rules = readHeaders(readFileSync(new URL('../public/_headers', import.meta.url), 'utf8'));
const pages = rules['/*'];

describe('security headers on every page', () => {
  it('stops browsers guessing file types, and keeps addresses out of other sites', () => {
    expect(pages['x-content-type-options']).toBe('nosniff');
    expect(pages['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('turns off the camera, microphone and location, which the site never uses', () => {
    expect(pages['permissions-policy']).toBe('camera=(), microphone=(), geolocation=()');
  });

  it('cannot be shown inside another site, so nobody can trick a click on it', () => {
    expect(pages['x-frame-options']).toBe('DENY');
    expect(pages['content-security-policy']).toContain("frame-ancestors 'none'");
  });

  it('limits only what the site never needs, so its own scripts and the video library still run', () => {
    const directives = pages['content-security-policy'].split(';').map((part) => part.trim().split(/\s+/)[0]);
    expect(directives.sort()).toEqual(['base-uri', 'frame-ancestors', 'object-src']);
  });
});

describe('caching', () => {
  it('keeps built files, whose names change with every edit, for a year', () => {
    expect(rules['/_astro/*']['cache-control']).toBe('public, max-age=31536000, immutable');
  });

  it('never caches the pages themselves for long, or a deploy would not reach returning visitors', () => {
    for (const [path, headers] of Object.entries(rules)) {
      if (path !== '/_astro/*') expect(headers['cache-control'] ?? '', path).not.toContain('immutable');
    }
  });
});

describe('search engine indexing', () => {
  it('prevents search engines from indexing pages.dev domains', () => {
    expect(rules['https://ezvideocompressor.pages.dev/*']['x-robots-tag']).toBe('noindex');
    expect(rules['https://:version.ezvideocompressor.pages.dev/*']['x-robots-tag']).toBe('noindex');
  });
});
