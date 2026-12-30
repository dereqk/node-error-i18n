import type { Locale, TranslationTable } from '../types.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { ptBR } from './pt-BR.ts';
import { ru } from './ru.ts';
import { zh } from './zh.ts';

export type TranslatedLocale = Exclude<Locale, 'en'>;

/** All translation tables, keyed by canonical locale (English lives in the catalog). */
export const translations: Readonly<Record<TranslatedLocale, TranslationTable>> = Object.freeze({
  es,
  fr,
  'pt-BR': ptBR,
  ru,
  zh,
});

export function getTranslationTable(locale: Locale): TranslationTable | undefined {
  return locale === 'en' ? undefined : translations[locale];
}

export { es, fr, ptBR, ru, zh };
