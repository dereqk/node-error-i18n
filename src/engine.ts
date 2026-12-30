import { catalog } from './catalog/index.ts';
import { detectLocale, resolveLocale } from './locales.ts';
import { translations } from './translations/index.ts';
import type {
  ErrorDefinition,
  Locale,
  LocaleInput,
  MatchMode,
  TranslateOptions,
  TranslationResult,
} from './types.ts';

const PLACEHOLDER_RE = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const EMPTY_PARAMS: Readonly<Record<string, string>> = Object.freeze({});

/** Names of the `{placeholders}` used by a template, in order of first appearance. */
export function getTemplatePlaceholders(template: string): string[] {
  const names: string[] = [];
  for (const match of template.matchAll(PLACEHOLDER_RE)) {
    const name = match[1];
    if (name !== undefined && !names.includes(name)) names.push(name);
  }
  return names;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface CompiledPattern {
  readonly regex: RegExp;
  readonly params: readonly string[];
}

interface CompiledDefinition {
  readonly def: ErrorDefinition;
  readonly patterns: readonly CompiledPattern[];
}

function compileTemplate(template: string, mode: MatchMode): CompiledPattern {
  const params: string[] = [];
  let source = '';
  let cursor = 0;

  for (const match of template.matchAll(PLACEHOLDER_RE)) {
    const index = match.index ?? 0;
    source += escapeRegExp(template.slice(cursor, index));
    const name = match[1];
    if (name === undefined) continue;
    params.push(name);
    source += '(.+?)';
    cursor = index + match[0].length;
  }
  source += escapeRegExp(template.slice(cursor));

  // A trailing placeholder in replace mode has no delimiter after it: make it greedy.
  if (mode === 'replace' && params.length > 0 && cursor === template.length) {
    const last = source.lastIndexOf('(.+?)');
    if (last !== -1) source = `${source.slice(0, last)}(.+)${source.slice(last + 5)}`;
  }

  if (mode === 'full') source = `^${source}$`;
  return { regex: new RegExp(source), params };
}

function compileDefinition(def: ErrorDefinition): CompiledDefinition {
  const mode: MatchMode = def.mode ?? 'full';

  if (def.regex !== undefined) {
    if (def.regex.global || def.regex.sticky) {
      throw new Error(`Catalog entry "${def.id}" must not use a global or sticky regex`);
    }
    return { def, patterns: [{ regex: def.regex, params: getTemplatePlaceholders(def.template) }] };
  }

  const templates = [def.template, ...(def.aliases ?? [])];
  return { def, patterns: templates.map((template) => compileTemplate(template, mode)) };
}

const compiledById = new Map<string, CompiledDefinition>();
const compiledByCode = new Map<string, CompiledDefinition>();
const messageDefinitions: CompiledDefinition[] = [];
const codedFullDefinitions: CompiledDefinition[] = [];
const replaceDefinitions: CompiledDefinition[] = [];

for (const def of catalog) {
  const compiled = compileDefinition(def);
  compiledById.set(def.id, compiled);
  if (def.code !== undefined) {
    compiledByCode.set(def.code, compiled);
    if ((def.mode ?? 'full') === 'replace') replaceDefinitions.push(compiled);
    else codedFullDefinitions.push(compiled);
  } else {
    // Runtime / uncoded errors are matched by message, in catalog order.
    messageDefinitions.push(compiled);
  }
}
// Longer phrases first so e.g. "self-signed certificate in certificate chain"
// wins over "self-signed certificate".
replaceDefinitions.sort((a, b) => b.def.template.length - a.def.template.length);

function selectTemplate(
  def: ErrorDefinition,
  target: Locale,
  fallback: Locale,
): { readonly template: string; readonly locale: Locale } | null {
  if (target !== 'en') {
    const template = translations[target][def.id];
    if (typeof template === 'string' && template.length > 0) return { template, locale: target };
  }
  if (fallback !== 'en' && fallback !== target) {
    const template = translations[fallback][def.id];
    if (typeof template === 'string' && template.length > 0) return { template, locale: fallback };
  }
  return null;
}

function renderTemplate(template: string, params: Readonly<Record<string, string>>): string | null {
  let missing = false;
  const output = template.replace(PLACEHOLDER_RE, (whole, name: string) => {
    const value = Object.hasOwn(params, name) ? params[name] : undefined;
    if (value === undefined) {
      missing = true;
      return whole;
    }
    return value;
  });
  return missing ? null : output;
}

interface AppliedTranslation {
  readonly def: ErrorDefinition;
  readonly locale: Locale;
  readonly message: string;
  readonly params: Readonly<Record<string, string>>;
}

function applyDefinition(
  compiled: CompiledDefinition,
  message: string,
  target: Locale,
  fallback: Locale,
): AppliedTranslation | null {
  const def = compiled.def;
  const chosen = selectTemplate(def, target, fallback);
  if (chosen === null) return null;
  const mode: MatchMode = def.mode ?? 'full';

  for (const pattern of compiled.patterns) {
    const match = pattern.regex.exec(message);
    if (match === null) continue;
    if (mode === 'full' && (match.index !== 0 || match[0].length !== message.length)) continue;

    const params: Record<string, string> = {};
    let complete = true;
    for (let i = 0; i < pattern.params.length; i++) {
      const name = pattern.params[i];
      const value = match[i + 1];
      if (name === undefined || value === undefined) {
        complete = false;
        break;
      }
      params[name] = value;
    }
    if (!complete) continue;

    const rendered = renderTemplate(chosen.template, params);
    if (rendered === null) continue;

    const translatedMessage =
      mode === 'replace'
        ? `${message.slice(0, match.index)}${rendered}${message.slice(match.index + match[0].length)}`
        : rendered;

    return { def, locale: chosen.locale, message: translatedMessage, params };
  }

  return null;
}

interface TextTranslation {
  readonly def: ErrorDefinition | null;
  readonly code: string | null;
  readonly locale: Locale;
  readonly message: string;
  readonly translated: boolean;
  readonly params: Readonly<Record<string, string>>;
  readonly mode: MatchMode | null;
}

function toTextTranslation(
  applied: AppliedTranslation,
  fallbackCode: string | undefined,
): TextTranslation {
  return {
    def: applied.def,
    code: applied.def.code ?? fallbackCode ?? null,
    locale: applied.locale,
    message: applied.message,
    translated: true,
    params: applied.params,
    mode: applied.def.mode ?? 'full',
  };
}

function translateText(
  message: string,
  target: Locale,
  fallback: Locale,
  codeHint?: string,
): TextTranslation {
  let code: string | undefined = codeHint;
  if (code === undefined) {
    const prefix = /^([A-Z][A-Z0-9_]{2,}):/.exec(message);
    if (prefix?.[1] !== undefined) code = prefix[1];
  }

  const untranslated: TextTranslation = {
    def: null,
    code: code ?? null,
    locale: target,
    message,
    translated: false,
    params: EMPTY_PARAMS,
    mode: null,
  };

  // English is the source language: nothing to translate.
  if (target === 'en' || message.length === 0) return untranslated;

  // 1. Error with a known `err.code` (or a "CODE: ..." message).
  if (code !== undefined) {
    const compiled = compiledByCode.get(code);
    if (compiled !== undefined) {
      const applied = applyDefinition(compiled, message, target, fallback);
      if (applied !== null) return toTextTranslation(applied, code);
    }
  }

  // 2. Uncoded runtime errors (TypeError, JSON.parse, ...), in catalog order.
  for (const compiled of messageDefinitions) {
    const applied = applyDefinition(compiled, message, target, fallback);
    if (applied !== null) return toTextTranslation(applied, code);
  }

  // 2b. Coded errors whose English message carries no "CODE:" prefix
  //     (argument validation, HTTP, streams...), e.g. a message pasted from a log.
  for (const compiled of codedFullDefinitions) {
    if (compiled.def.code === code) continue;
    const applied = applyDefinition(compiled, message, target, fallback);
    if (applied !== null) return toTextTranslation(applied, code);
  }

  // 3. Errno-style errors with a message-only phrasing ("socket hang up",
  //    "self-signed certificate", ...), longest first.
  for (const compiled of replaceDefinitions) {
    if (compiled.def.code === code) continue;
    const applied = applyDefinition(compiled, message, target, fallback);
    if (applied !== null) return toTextTranslation(applied, code);
  }

  return untranslated;
}

interface ErrorInfo {
  readonly message: string;
  readonly code?: string;
}

function safeString(value: unknown): string {
  try {
    return String(value);
  } catch {
    return Object.prototype.toString.call(value);
  }
}

function extractErrorInfo(error: unknown): ErrorInfo {
  if (typeof error === 'string') return { message: error };

  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? { message: error.message, code } : { message: error.message };
  }

  if (typeof error === 'object' && error !== null) {
    const record = error as { message?: unknown; code?: unknown };
    const message = typeof record.message === 'string' ? record.message : safeString(error);
    return typeof record.code === 'string' ? { message, code: record.code } : { message };
  }

  return { message: safeString(error) };
}

function resolveTarget(
  locale: LocaleInput | null | undefined,
  options?: TranslateOptions,
): { readonly target: Locale; readonly fallback: Locale } {
  const fallback = resolveLocale(options?.fallbackLocale) ?? 'en';
  const target =
    locale === undefined || locale === null ? detectLocale() : (resolveLocale(locale) ?? fallback);
  return { target, fallback };
}

/**
 * Translate any thrown value (Error, string, plain object, ...) and return the
 * localized message. Unknown errors are returned unchanged.
 */
export function translateError(
  error: unknown,
  locale?: LocaleInput | null,
  options?: TranslateOptions,
): string {
  return translateErrorDetailed(error, locale, options).message;
}

/** Like {@link translateError}, but returns metadata about the match. */
export function translateErrorDetailed(
  error: unknown,
  locale?: LocaleInput | null,
  options?: TranslateOptions,
): TranslationResult {
  const info = extractErrorInfo(error);
  const { target, fallback } = resolveTarget(locale, options);
  const result = translateText(info.message, target, fallback, info.code);

  return {
    id: result.def?.id ?? null,
    code: result.code ?? info.code ?? null,
    category: result.def?.category ?? null,
    locale: result.locale,
    message: result.message,
    originalMessage: info.message,
    translated: result.translated,
    params: result.params,
    mode: result.mode,
  };
}

/** Translate a raw error message string (e.g. one copied from a log file). */
export function translateMessage(
  message: string,
  locale?: LocaleInput | null,
  options?: TranslateOptions,
): string {
  return translateMessageDetailed(message, locale, options).message;
}

/** Like {@link translateMessage}, but returns metadata about the match. */
export function translateMessageDetailed(
  message: string,
  locale?: LocaleInput | null,
  options?: TranslateOptions,
): TranslationResult {
  const text = typeof message === 'string' ? message : safeString(message);
  const { target, fallback } = resolveTarget(locale, options);
  const result = translateText(text, target, fallback);

  return {
    id: result.def?.id ?? null,
    code: result.code,
    category: result.def?.category ?? null,
    locale: result.locale,
    message: result.message,
    originalMessage: text,
    translated: result.translated,
    params: result.params,
    mode: result.mode,
  };
}

/**
 * Return the localized template for a catalog entry (by error code or catalog id).
 * Unknown placeholders in `params` are left untouched, so calling it without
 * params is a handy way to inspect a template. Returns `undefined` for unknown codes.
 */
export function translateCode(
  code: string,
  locale?: LocaleInput | null,
  params?: Readonly<Record<string, unknown>>,
  options?: TranslateOptions,
): string | undefined {
  const compiled = compiledByCode.get(code) ?? compiledById.get(code);
  if (compiled === undefined) return undefined;

  const def = compiled.def;
  const { target, fallback } = resolveTarget(locale, options);

  let template: string | undefined;
  if (target !== 'en') {
    const candidate = translations[target][def.id];
    if (typeof candidate === 'string' && candidate.length > 0) template = candidate;
    if (template === undefined && fallback !== 'en' && fallback !== target) {
      const fallbackCandidate = translations[fallback][def.id];
      if (typeof fallbackCandidate === 'string' && fallbackCandidate.length > 0) {
        template = fallbackCandidate;
      }
    }
  }
  if (template === undefined) template = def.template;

  if (params === undefined) return template;

  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) values[key] = String(value);
  return template.replace(PLACEHOLDER_RE, (whole, name: string) => values[name] ?? whole);
}

/** Look up a catalog definition by error code (e.g. `ENOENT`) or catalog id (e.g. `JS_NOT_DEFINED`). */
export function getErrorDefinition(codeOrId: string): ErrorDefinition | undefined {
  return (compiledByCode.get(codeOrId) ?? compiledById.get(codeOrId))?.def;
}

export interface Translator {
  readonly locale: Locale;
  translate(error: unknown, options?: TranslateOptions): string;
  translateDetailed(error: unknown, options?: TranslateOptions): TranslationResult;
  translateMessage(message: string, options?: TranslateOptions): string;
  translateMessageDetailed(message: string, options?: TranslateOptions): TranslationResult;
  translateCode(code: string, params?: Readonly<Record<string, unknown>>): string | undefined;
}

/** Create a translator bound to a locale: `const t = createTranslator('es'); t.translate(err)`. */
export function createTranslator(
  locale?: LocaleInput | null,
  options?: TranslateOptions,
): Translator {
  const fallback = resolveLocale(options?.fallbackLocale) ?? 'en';
  const resolved =
    locale === undefined || locale === null
      ? detectLocale()
      : (resolveLocale(locale) ?? fallback);

  return {
    locale: resolved,
    translate: (error, callOptions) =>
      translateError(error, resolved, { ...options, ...callOptions }),
    translateDetailed: (error, callOptions) =>
      translateErrorDetailed(error, resolved, { ...options, ...callOptions }),
    translateMessage: (message, callOptions) =>
      translateMessage(message, resolved, { ...options, ...callOptions }),
    translateMessageDetailed: (message, callOptions) =>
      translateMessageDetailed(message, resolved, { ...options, ...callOptions }),
    translateCode: (code, params) => translateCode(code, resolved, params, options),
  };
}
