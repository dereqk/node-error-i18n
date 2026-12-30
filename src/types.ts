/**
 * Supported locale codes. `en` is the source language (templates in the catalog).
 */
export const LOCALE_CODES = ['en', 'es', 'fr', 'pt-BR', 'ru', 'zh'] as const;

export type Locale = (typeof LOCALE_CODES)[number];

/** Any BCP 47-ish locale string: "es", "es-MX", "pt_BR", "zh-CN", ... */
export type LocaleInput = string;

export type ErrorCategory =
  | 'filesystem'
  | 'module'
  | 'network'
  | 'http'
  | 'stream'
  | 'process'
  | 'crypto'
  | 'validation'
  | 'runtime'
  | 'other';

/**
 * - `full` (default): the whole error message must match the English template.
 * - `replace`: only the matched fragment is translated; the rest of the message
 *   (paths, addresses, stack hints...) is kept untouched.
 */
export type MatchMode = 'full' | 'replace';

export interface ErrorDefinition {
  /** Catalog id. For coded Node errors it equals `code`; runtime errors use `JS_*` ids. */
  readonly id: string;
  /** Node.js `err.code` value, when the error has one (e.g. `ENOENT`, `ERR_MODULE_NOT_FOUND`). */
  readonly code?: string;
  readonly category: ErrorCategory;
  /**
   * Canonical English template. Dynamic parts are written as `{name}` placeholders,
   * e.g. `Cannot find module '{module}'`.
   */
  readonly template: string;
  /** Alternative English shapes that map to the same template and placeholders. */
  readonly aliases?: readonly string[];
  readonly mode?: MatchMode;
  /**
   * Optional custom regular expression. Capturing groups are mapped, in order, to the
   * placeholders of `template` (in order of first appearance).
   */
  readonly regex?: RegExp;
}

/** Catalog source entry; `id` defaults to `code` when omitted. */
export type ErrorSeed = Omit<ErrorDefinition, 'id'> & { readonly id?: string };

/** Translation table for one locale: catalog id -> localized template. */
export type TranslationTable = Readonly<Record<string, string>>;

export interface LocaleInfo {
  readonly code: Locale;
  readonly name: string;
  readonly nativeName: string;
  readonly dir: 'ltr' | 'rtl';
}

export interface TranslateOptions {
  /** Locale used when the requested locale has no translation for an entry. Defaults to `en`. */
  readonly fallbackLocale?: LocaleInput;
}

export interface TranslationResult {
  /** Matched catalog id (e.g. `ENOENT`, `ERR_MODULE_NOT_FOUND`, `JS_NOT_DEFINED`), or `null`. */
  readonly id: string | null;
  /** `err.code` (or detected code prefix), when known. */
  readonly code: string | null;
  readonly category: ErrorCategory | null;
  /** Locale actually used for the returned message. */
  readonly locale: Locale;
  /** Localized message, or the original message when no translation was possible. */
  readonly message: string;
  readonly originalMessage: string;
  /** `true` when a catalog entry matched and the message was translated. */
  readonly translated: boolean;
  /** Values captured from the template placeholders. */
  readonly params: Readonly<Record<string, string>>;
  readonly mode: MatchMode | null;
}
