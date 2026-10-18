import type { Lang } from './languages';
import en, { type Dict } from './en';
import es from './es';
import ja from './ja';
import fr from './fr';
import de from './de';
import pt from './pt';
import ko from './ko';
import it from './it';

const DICTS: Record<Lang, Dict> = { en, es, ja, fr, de, pt, ko, it };

/** All the words for one language. */
export function dict(lang: Lang): Dict {
  return DICTS[lang];
}
