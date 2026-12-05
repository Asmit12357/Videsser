import es from './es.json';
import de from './de.json';
import fr from './fr.json';
import it from './it.json';
import pt from './pt.json';
import ja from './ja.json';
import ko from './ko.json';
import type { Lang } from '../languages';

const translations = { es, de, fr, it, pt, ja, ko };
export function toolCopy(lang: Lang) {
  return lang === 'en' ? undefined : translations[lang];
}
