import { localePath, type Lang } from './languages';

export const LINK_CLASS = 'font-semibold text-cobalt underline underline-offset-4 dark:text-butter';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Turns a dictionary sentence into HTML: **bold** for a lead-in, [words](/page) for a link. Links to
 * translated pages point at the same language. Only the dictionaries' own text goes through this.
 */
export function rich(text: string, lang: Lang): string {
  return escape(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-fg">$1</strong>')
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, label: string, href: string) => `<a href="${localePath(lang, href)}" class="${LINK_CLASS}">${label}</a>`);
}

/** Splits "or [choose a file] from your device" around its marked words. */
export function marked(text: string): [string, string, string] {
  const match = /^(.*?)\[(.+?)\](.*)$/s.exec(text);
  return match ? [match[1], match[2], match[3]] : [text, '', ''];
}

/** Fills {name} parts of a dictionary sentence. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`));
}
