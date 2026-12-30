export {
  createTranslator,
  getErrorDefinition,
  getTemplatePlaceholders,
  translateCode,
  translateError,
  translateErrorDetailed,
  translateMessage,
  translateMessageDetailed,
} from './engine.ts';
export type { Translator } from './engine.ts';

export {
  detectLocale,
  getLocaleInfo,
  isLocale,
  locales,
  resolveLocale,
} from './locales.ts';

export { catalog } from './catalog/index.ts';
export { translations } from './translations/index.ts';
export type { TranslatedLocale } from './translations/index.ts';
export { VERSION } from './version.ts';

export { LOCALE_CODES } from './types.ts';
export type {
  ErrorCategory,
  ErrorDefinition,
  ErrorSeed,
  Locale,
  LocaleInfo,
  LocaleInput,
  MatchMode,
  TranslateOptions,
  TranslationResult,
  TranslationTable,
} from './types.ts';
