/**
 * The site's languages. English keeps the addresses it always had (/, /about/, ...); every other
 * language lives under its own folder (/es/, /es/about/, ...). See docs.astro.build/en/recipes/i18n/.
 */
export const LANGS = ['en', 'es', 'ja', 'fr', 'de', 'pt', 'ko', 'it'] as const;
export type Lang = (typeof LANGS)[number];

export const DEFAULT_LANG: Lang = 'en';

/** The languages with their own folder, for getStaticPaths(). */
export const TRANSLATED_LANGS = LANGS.filter((lang) => lang !== DEFAULT_LANG);

/** Each language's name in that language, for the language menu. */
export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  es: 'Español',
  ja: '日本語',
  fr: 'Français',
  de: 'Deutsch',
  pt: 'Português',
  ko: '한국어',
  it: 'Italiano',
};

/** The <html lang> tag. The Portuguese pages are written in Brazilian Portuguese. */
export const HTML_LANG: Record<Lang, string> = { en: 'en', es: 'es', ja: 'ja', fr: 'fr', de: 'de', pt: 'pt-BR', ko: 'ko', it: 'it' };

/** The hreflang tag. There is one Portuguese version, so it is offered to every Portuguese reader. */
export const HREFLANG: Record<Lang, string> = { en: 'en', es: 'es', ja: 'ja', fr: 'fr', de: 'de', pt: 'pt', ko: 'ko', it: 'it' };

export const OG_LOCALE: Record<Lang, string> = {
  en: 'en_US',
  es: 'es_ES',
  ja: 'ja_JP',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_BR',
  ko: 'ko_KR',
  it: 'it_IT',
};

/** The pages that exist in every language. The legal pages are English only. */
export const TOOL_SLUGS = ['discord-video-compressor', 'email-video-compressor', 'whatsapp-video-compressor', 'compress-mov-to-mp4', 'private-video-compressor'] as const;
export type ToolSlug = typeof TOOL_SLUGS[number];
export const TRANSLATED_PAGES = ['/', '/how-it-works/', '/about/', '/contact/', ...TOOL_SLUGS.map(slug => `/${slug}/`)];

const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

export function isTranslated(page: string): boolean {
  return TRANSLATED_PAGES.includes(withSlash(page));
}

/**
 * The address of a page in a language. English addresses are left exactly as written; a page with
 * no translation keeps its English address in every language.
 */
export function localePath(lang: Lang, path: string): string {
  if (lang === DEFAULT_LANG || !isTranslated(path)) return path;
  return `/${lang}${withSlash(path)}`;
}

/** Splits an address into its language and the page: "/es/about/" is Spanish "/about/". */
export function splitPath(pathname: string): { lang: Lang; page: string } {
  const [, first, ...rest] = pathname.split('/');
  const lang = TRANSLATED_LANGS.find((code) => code === first);
  if (!lang) return { lang: DEFAULT_LANG, page: pathname };
  return { lang, page: `/${rest.join('/')}` };
}
