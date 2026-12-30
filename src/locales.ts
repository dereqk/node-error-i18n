import { LOCALE_CODES, type Locale, type LocaleInfo } from './types.ts';

export const locales: readonly LocaleInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)', dir: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr' },
];

const LOCALE_SET: ReadonlySet<string> = new Set(LOCALE_CODES);

/** Type guard: is `value` exactly one of the canonical locale codes? */
export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALE_SET.has(value);
}

/**
 * Normalize a locale string ("es-MX", "pt_BR", "zh-CN", "FR") to a supported
 * canonical locale code, or `undefined` when the language is not supported.
 *
 * Aliases such as `pt-PT` -> `pt-BR` and `zh-TW` -> `zh` fall back to the
 * closest available translation.
 */
export function resolveLocale(input?: string | null): Locale | undefined {
  if (typeof input !== 'string') return undefined;
  const normalized = input.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return undefined;

  const language = normalized.split('-')[0];
  switch (language) {
    case 'en':
      return 'en';
    case 'es':
      return 'es';
    case 'fr':
      return 'fr';
    case 'pt':
      return 'pt-BR';
    case 'ru':
      return 'ru';
    case 'zh':
      return 'zh';
    default:
      return undefined;
  }
}

export function getLocaleInfo(code: string): LocaleInfo | undefined {
  const resolved = resolveLocale(code);
  return resolved === undefined ? undefined : locales.find((locale) => locale.code === resolved);
}

const ENV_KEYS = ['NODELANG_LOCALE', 'LC_ALL', 'LC_MESSAGES', 'LANG', 'LANGUAGE'] as const;

type EnvLike = Readonly<Record<string, string | undefined>>;

/**
 * Detect the preferred locale from environment variables (NODELANG_LOCALE,
 * LC_ALL, LC_MESSAGES, LANG, LANGUAGE), then from `Intl`, falling back to `en`.
 * Pass `env` to test with a custom environment.
 */
export function detectLocale(env?: EnvLike): Locale {
  const source: EnvLike | undefined =
    env ?? (typeof process !== 'undefined' ? process.env : undefined);

  if (source) {
    for (const key of ENV_KEYS) {
      const raw = source[key];
      if (typeof raw !== 'string' || raw.length === 0) continue;
      if (key === 'LANGUAGE') {
        for (const part of raw.split(':')) {
          const resolved = resolveLocale(part);
          if (resolved) return resolved;
        }
        continue;
      }
      const resolved = resolveLocale(raw);
      if (resolved) return resolved;
    }
  }

  try {
    const intl = Intl.DateTimeFormat().resolvedOptions().locale;
    const resolved = resolveLocale(intl);
    if (resolved) return resolved;
  } catch {
    // Intl may be unavailable in exotic runtimes; ignore and use the default.
  }

  return 'en';
}
