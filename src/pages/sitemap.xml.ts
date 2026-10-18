import type { APIRoute } from 'astro';
import { HREFLANG, LANGS, TRANSLATED_LANGS, isTranslated, localePath } from '../i18n/languages';

// Every page in this folder, so a new page is listed without touching this file. Error pages stay out.
const ERROR_PAGES = new Set(['404', '500']);
const english = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.slice(2, -'.astro'.length))
  .filter((name) => !ERROR_PAGES.has(name))
  .map((name) => (name === 'index' ? '/' : `/${name}/`));
// Plus each translated page in every other language.
const pages = [...english, ...english.filter(isTranslated).flatMap((page) => TRANSLATED_LANGS.map((lang) => localePath(lang, page)))].sort();

/** The page with its language folder taken off: "/es/about/" is "/about/". */
const base = (path: string) => {
  const match = /^\/([a-z]{2})(\/.*)$/.exec(path);
  return match && (TRANSLATED_LANGS as string[]).includes(match[1]) ? match[2] : path;
};

export const GET: APIRoute = ({ site }) => {
  const urls = pages.map((path) => {
    const page = base(path);
    // A translated page lists every language's copy, the same as its hreflang links.
    const alternates = isTranslated(page)
      ? [
          ...LANGS.map((lang) => `<xhtml:link rel="alternate" hreflang="${HREFLANG[lang]}" href="${new URL(localePath(lang, page), site)}"/>`),
          `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(page, site)}"/>`,
        ].join('')
      : '';
    return `  <url><loc>${new URL(path, site)}</loc>${alternates}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
