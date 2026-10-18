import { afterEach, describe, expect, it } from 'vitest';
import { dict } from '../src/i18n';
import en, { type Block } from '../src/i18n/en';
import { LANGS, TRANSLATED_LANGS, isTranslated, localePath, splitPath } from '../src/i18n/languages';
import { fill, marked, rich } from '../src/i18n/rich';
import { etaText, formatBytes } from '../src/lib/format';
import { MESSAGES_EN, msg, setMessages } from '../src/lib/messages';

const MB = 1024 ** 2;

afterEach(() => setMessages(MESSAGES_EN));

describe('addresses', () => {
  it('keeps English addresses exactly as written', () => {
    expect(localePath('en', '/how-it-works')).toBe('/how-it-works');
    expect(localePath('en', '/')).toBe('/');
  });

  it('puts translated pages in the language folder, with a closing slash', () => {
    expect(localePath('es', '/')).toBe('/es/');
    expect(localePath('ja', '/how-it-works')).toBe('/ja/how-it-works/');
    expect(localePath('de', '/about/')).toBe('/de/about/');
  });

  it('leaves English-only pages at their English address', () => {
    expect(localePath('fr', '/privacy')).toBe('/privacy');
    expect(localePath('ko', '/discord-video-compressor/')).toBe('/discord-video-compressor/');
    expect(isTranslated('/terms/')).toBe(false);
  });

  it('reads the language and page back from an address', () => {
    expect(splitPath('/es/about/')).toEqual({ lang: 'es', page: '/about/' });
    expect(splitPath('/pt/')).toEqual({ lang: 'pt', page: '/' });
    expect(splitPath('/about/')).toEqual({ lang: 'en', page: '/about/' });
    // A page whose name starts like a language code is still English.
    expect(splitPath('/italy/')).toEqual({ lang: 'en', page: '/italy/' });
  });
});

describe('page text', () => {
  it('marks bold lead-ins and links, and points links at the same language', () => {
    expect(rich('**Free.** See [how it works](/how-it-works) & [privacy](/privacy).', 'es')).toBe(
      '<strong class="text-fg">Free.</strong> See <a href="/es/how-it-works/" class="font-semibold text-cobalt underline underline-offset-4 dark:text-butter">how it works</a> &amp; <a href="/privacy" class="font-semibold text-cobalt underline underline-offset-4 dark:text-butter">privacy</a>.',
    );
  });

  it('escapes anything that looks like HTML', () => {
    expect(rich('<b>"x"</b>', 'en')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  });

  it('splits around marked words and fills in values', () => {
    expect(marked('or [choose a file] from your device')).toEqual(['or ', 'choose a file', ' from your device']);
    expect(marked('no marks')).toEqual(['no marks', '', '']);
    expect(fill('{limit} limit, aims for {aim} MB', { limit: '20 MB', aim: 18 })).toBe('20 MB limit, aims for 18 MB');
  });
});

describe('messages', () => {
  it('fills in values', () => {
    expect(msg('targetTooSmall', { duration: '1:00', size: '1.4 MB' })).toBe('Too small for a 1:00 video. Try at least 1.4 MB.');
  });

  it('switches language, including the decimal mark and size units', () => {
    setMessages(dict('fr').messages);
    expect(formatBytes(1.5 * MB)).toBe('1,5 Mo');
    expect(formatBytes(0)).toBe('0 o');
    expect(etaText(2.5 * 3600)).toBe('Environ 2,5 heures restantes');
    setMessages(dict('de').messages);
    expect(formatBytes(1.5 * MB)).toBe('1,5 MB');
    setMessages(dict('ja').messages);
    expect(formatBytes(1.5 * MB)).toBe('1.5 MB');
  });
});

/** The {name} parts of a sentence, sorted. */
const slots = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
/** The pages a sentence links to, in order. */
const links = (text: string) => [...text.matchAll(/\]\((.+?)\)/g)].map((m) => m[1]);
const shape = (blocks: Block[]) => blocks.map((block) => (typeof block === 'string' ? 'p' : `ul${block.length}`));

describe.each(TRANSLATED_LANGS)('the %s translation', (lang) => {
  const t = dict(lang);

  it('fills in the same values as English in every message', () => {
    for (const [key, text] of Object.entries(en.messages)) {
      expect(slots(t.messages[key as keyof typeof en.messages]), key).toEqual(slots(text));
    }
    expect(t.messages.units.split(' ')).toHaveLength(5);
    expect(slots(t.tool.limitLine)).toEqual(slots(en.tool.limitLine));
    expect(slots(t.contact.orWrite)).toEqual(['email']);
    expect(marked(t.tool.orChoose)[1]).not.toBe('');
    expect(marked(t.tool.tapToPick)[1]).not.toBe('');
  });

  it('has the same sections, lists and links as English', () => {
    expect(t.home.steps).toHaveLength(en.home.steps.length);
    expect(t.home.features).toHaveLength(en.home.features.length);
    expect(t.home.faqs).toHaveLength(en.home.faqs.length);
    expect(t.home.guide.map((part) => part.body.length)).toEqual(en.home.guide.map((part) => part.body.length));
    expect(t.home.guide.flatMap((part) => part.body.flatMap(links))).toEqual(en.home.guide.flatMap((part) => part.body.flatMap(links)));
    for (const key of ['howItWorks', 'about', 'contact'] as const) {
      expect(t[key].sections.map((s) => shape(s.blocks)), key).toEqual(en[key].sections.map((s) => shape(s.blocks)));
      const all = (d: typeof t) => d[key].sections.flatMap((s) => s.blocks.flat().flatMap(links));
      expect(all(t), key).toEqual(all(en));
    }
    expect(links(t.howItWorks.outro)).toEqual(links(en.howItWorks.outro));
  });

  it('is actually translated', () => {
    expect(t.home.title).not.toBe(en.home.title);
    expect(t.home.description).not.toBe(en.home.description);
    expect(t.tool.compress).not.toBe(en.tool.compress);
    expect(t.messages.download).not.toBe(en.messages.download);
  });
});

it('has a dictionary for every language', () => {
  for (const lang of LANGS) expect(dict(lang).home.title).toBeTruthy();
});
