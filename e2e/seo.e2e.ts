import { expect, test } from '@playwright/test';
import { dict } from '../src/i18n';
import { HTML_LANG, TOOL_SLUGS, TRANSLATED_LANGS, splitPath } from '../src/i18n/languages';

// What search engines and link previews read from each page, compared with a recorded baseline
// (e2e/__snapshots__/seo.e2e.ts/seo-baseline.json). Any change to a title, description, address,
// heading, link or structured data fails here until it is meant: then run `npm run test:seo:update`
// and review the baseline's diff before committing it.

const SITE = 'https://ezvideocompressor.com';
const ERROR_PAGES = ['/no-such-page', '/500.html', ...TRANSLATED_LANGS.map((lang) => `/${lang}/404.html`)];

test.use({ javaScriptEnabled: false });

async function sitemapPaths(request: import('@playwright/test').APIRequestContext) {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
}

test('every page keeps its recorded titles, descriptions, addresses, headings, links and structured data', async ({ page, request }) => {
  const record: Record<string, unknown> = {};
  for (const path of [...(await sitemapPaths(request)), ...ERROR_PAGES]) {
    const response = await page.goto(path);
    record[path] = {
      status: response?.status(),
      ...(await page.evaluate(() => {
        const meta = (selector: string) => document.querySelector(selector)?.getAttribute('content') ?? null;
        const all = (selector: string, read: (node: Element) => string) => [...document.querySelectorAll(selector)].map(read);
        return {
          lang: document.documentElement.lang,
          title: document.title,
          description: meta('meta[name="description"]'),
          robots: meta('meta[name="robots"]'),
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
          alternates: all('link[rel="alternate"][hreflang]', (n) => `${n.getAttribute('hreflang')} ${n.getAttribute('href')}`),
          social: Object.fromEntries(
            all('meta[property^="og:"], meta[name^="twitter:"]', (n) => `${n.getAttribute('property') ?? n.getAttribute('name')}\t${n.getAttribute('content')}`).map(
              (line) => line.split('\t'),
            ),
          ),
          ogLocaleAlternates: all('meta[property="og:locale:alternate"]', (n) => n.getAttribute('content')!),
          headings: all('h1, h2, h3, h4, h5, h6', (n) => `${n.tagName} ${n.textContent!.replace(/\s+/g, ' ').trim()}`),
          links: [...new Set(all('a[href]', (n) => n.getAttribute('href')!))].sort(),
          structuredData: all('script[type="application/ld+json"]', (n) => JSON.parse(n.textContent!)),
        };
      })),
    };
  }
  expect(`${JSON.stringify(record, null, 2)}\n`).toMatchSnapshot('seo-baseline.json');
});

test('each indexable page has its own title, description and address, reached without a redirect', async ({ page, request }) => {
  const paths = await sitemapPaths(request);
  expect(new Set(paths).size).toBe(paths.length);
  const seen = { title: new Map<string, string>(), description: new Map<string, string>() };
  for (const path of paths) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    await page.goto(path);
    const { lang, page: barePath } = splitPath(path);
    const englishOnly = ['/compress-mp4/', '/compress-video-to-10mb/', '/compress-video-to-25mb/'].includes(path);
    if (englishOnly || TOOL_SLUGS.some(slug => barePath === `/${slug}/`)) {
      const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(text => JSON.parse(text));
      expect(schemas.map(schema => schema['@type']).sort()).toEqual(['BreadcrumbList', 'FAQPage', 'Organization', 'WebApplication']);
      expect(schemas.find(schema => schema['@type'] === 'WebApplication')).toMatchObject({
        url: SITE + path,
        inLanguage: HTML_LANG[lang],
        description: await page.locator('meta[name="description"]').getAttribute('content'),
        browserRequirements: dict(lang).home.browserRequirements,
      });
      if (englishOnly) {
        const faq = schemas.find(schema => schema['@type'] === 'FAQPage');
        expect(faq.mainEntity).toHaveLength(6);
        for (const question of faq.mainEntity) {
          expect(question.acceptedAnswer.text).not.toMatch(/<[^>]+>/);
        }
      }
      expect(await page.title()).toMatch(/ \| EZ Video Compressor$/);
    }
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute('href', SITE + path);
    for (const key of ['title', 'description'] as const) {
      const value = key === 'title' ? await page.title() : (await page.locator('meta[name="description"]').getAttribute('content'))!;
      expect(seen[key].get(value), `${path} has the same ${key} as ${seen[key].get(value)}`).toBeUndefined();
      seen[key].set(value, path);
    }
  }
});

test('the FAQ markup matches questions people can see on the page', async ({ page, request }) => {
  for (const path of (await sitemapPaths(request)).filter((p) => /^\/([a-z]{2}\/)?$/.test(p))) {
    await page.goto(path);
    const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) => JSON.parse(text));
    const app = blocks.find((b) => b['@type'] === 'WebApplication');
    expect(app, path).toMatchObject({ '@context': 'https://schema.org', name: 'EZ Video Compressor', url: SITE + path, offers: { '@type': 'Offer', price: '0' } });
    // The site name for search results, on the root home page only.
    const site = blocks.filter((b) => b['@type'] === 'WebSite');
    expect(site, path).toEqual(path === '/' ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'EZ Video Compressor - No Watermark or Sign-up', alternateName: 'EZ Video Compressor', url: SITE + '/' }] : []);
    const faq = blocks.find((b) => b['@type'] === 'FAQPage');
    expect(faq?.mainEntity.length, path).toBeGreaterThan(2);
    const shown = (await page.locator('main').innerText()).replace(/\s+/g, ' ');
    for (const item of faq.mainEntity) {
      expect(item['@type']).toBe('Question');
      expect(item.acceptedAnswer['@type']).toBe('Answer');
      expect(item.acceptedAnswer.text.length, item.name).toBeGreaterThan(20);
      // Search engines ignore FAQ markup for questions that aren't on the page.
      expect(shown, `${path}: "${item.name}"`).toContain(item.name.replace(/\s+/g, ' '));
    }
  }
});
