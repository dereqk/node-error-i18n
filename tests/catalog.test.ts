import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalog, getTemplatePlaceholders, LOCALE_CODES, translations } from '../src/index.ts';
import type { ErrorCategory, Locale } from '../src/index.ts';

const TRANSLATED_LOCALES = LOCALE_CODES.filter((locale): locale is Exclude<Locale, 'en'> => locale !== 'en');

const CATEGORIES: readonly ErrorCategory[] = [
  'filesystem',
  'network',
  'runtime',
  'module',
  'validation',
  'http',
  'stream',
  'process',
  'crypto',
  'other',
];

/** Number of capturing groups in a regular expression (without global/sticky flags). */
function countCaptureGroups(regex: RegExp): number {
  const probe = new RegExp(`(?:${regex.source})|`).exec('');
  assert.notEqual(probe, null);
  return probe.length - 1;
}

test('catalog covers at least 100 errors', () => {
  assert.ok(catalog.length >= 100, `expected >= 100 entries, got ${catalog.length}`);
  const coded = catalog.filter((def) => def.code !== undefined);
  assert.ok(coded.length >= 100, `expected >= 100 coded Node.js errors, got ${coded.length}`);
});

test('catalog ships at least 5 translated locales besides English', () => {
  assert.ok(TRANSLATED_LOCALES.length >= 5);
  assert.deepEqual(TRANSLATED_LOCALES, ['es', 'fr', 'pt-BR', 'ru', 'zh']);
});

test('catalog ids and error codes are unique', () => {
  const ids = new Set<string>();
  const codes = new Set<string>();
  for (const def of catalog) {
    assert.ok(def.id.length > 0);
    assert.equal(ids.has(def.id), false, `duplicate id: ${def.id}`);
    ids.add(def.id);
    if (def.code !== undefined) {
      assert.equal(codes.has(def.code), false, `duplicate code: ${def.code}`);
      codes.add(def.code);
      // Coded definitions are indexed by their code, so id must equal code.
      assert.equal(def.id, def.code);
    }
  }
});

test('every definition is well formed', () => {
  for (const def of catalog) {
    assert.equal(CATEGORIES.includes(def.category), true, `unknown category on ${def.id}`);
    assert.equal(typeof def.template, 'string');
    assert.ok(def.template.length > 0, `empty template on ${def.id}`);
    assert.ok(def.mode === undefined || def.mode === 'full' || def.mode === 'replace');

    // Every opening brace in the template starts a {placeholder}.
    const withoutPlaceholders = def.template.replace(/\{[A-Za-z_][A-Za-z0-9_]*\}/g, '');
    assert.equal(withoutPlaceholders.includes('{'), false, `stray opening brace in ${def.id}`);

    if (def.regex !== undefined) {
      assert.equal(def.regex.global, false, `global regex on ${def.id}`);
      assert.equal(def.regex.sticky, false, `sticky regex on ${def.id}`);
      assert.equal((def.aliases ?? []).length, 0, `regex entry ${def.id} should not have aliases`);
      const placeholders = getTemplatePlaceholders(def.template);
      assert.equal(
        countCaptureGroups(def.regex),
        placeholders.length,
        `regex on ${def.id} must have one capture group per placeholder`,
      );
    } else {
      const placeholders = new Set(getTemplatePlaceholders(def.template));
      for (const alias of def.aliases ?? []) {
        const aliasPlaceholders = new Set(getTemplatePlaceholders(alias));
        assert.deepEqual(
          [...aliasPlaceholders].sort(),
          [...placeholders].sort(),
          `alias of ${def.id} has different placeholders: ${alias}`,
        );
        const aliasWithoutPlaceholders = alias.replace(/\{[A-Za-z_][A-Za-z0-9_]*\}/g, '');
        assert.equal(aliasWithoutPlaceholders.includes('{'), false, `stray opening brace in alias of ${def.id}`);
      }
    }
  }
});

test('every category is represented', () => {
  const counts = new Map<ErrorCategory, number>();
  for (const def of catalog) counts.set(def.category, (counts.get(def.category) ?? 0) + 1);
  for (const category of CATEGORIES) {
    assert.ok((counts.get(category) ?? 0) > 0, `no entries for category ${category}`);
  }
});

test('all translations are complete and consistent with the English templates', () => {
  for (const locale of TRANSLATED_LOCALES) {
    const table = translations[locale];
    assert.equal(typeof table, 'object');
    const translatedIds = Object.keys(table).sort();
    const catalogIds = catalog.map((def) => def.id).sort();
    assert.deepEqual(translatedIds, catalogIds, `${locale} must translate every catalog entry`);

    for (const def of catalog) {
      const template = table[def.id];
      assert.equal(typeof template, 'string', `${locale}:${def.id} must be a string`);
      assert.ok((template ?? '').length > 0, `${locale}:${def.id} must not be empty`);
      assert.notEqual(template, def.template, `${locale}:${def.id} should actually be translated`);

      const englishPlaceholders = new Set(getTemplatePlaceholders(def.template));
      for (const placeholder of getTemplatePlaceholders(template ?? '')) {
        assert.equal(
          englishPlaceholders.has(placeholder),
          true,
          `${locale}:${def.id} uses unknown placeholder {${placeholder}}`,
        );
      }

      const withoutPlaceholders = (template ?? '').replace(/\{[A-Za-z_][A-Za-z0-9_]*\}/g, '');
      assert.equal(withoutPlaceholders.includes('{'), false, `${locale}:${def.id} has a stray opening brace`);
    }
  }
});

test('English templates keep their parameters in translated templates where it matters', () => {
  // Sanity sample: key codes used in tests keep all their English placeholders.
  const mustKeep: Readonly<Record<string, readonly string[]>> = {
    ENOENT: [],
    ERR_INVALID_ARG_TYPE: ['name', 'expected', 'received'],
    ERR_OUT_OF_RANGE: ['name', 'range', 'received'],
    ERR_MODULE_NOT_FOUND: ['module', 'parent'],
    MODULE_NOT_FOUND: ['module'],
    ERR_TLS_CERT_ALTNAME_INVALID: ['reason'],
    ERR_HTTP_INVALID_STATUS_CODE: ['code'],
    JS_CANNOT_READ_PROPERTIES: ['value', 'property'],
    JS_NOT_DEFINED: ['name'],
    JS_JSON_UNEXPECTED_TOKEN: ['token', 'input'],
  };
  for (const locale of TRANSLATED_LOCALES) {
    for (const [id, placeholders] of Object.entries(mustKeep)) {
      const template = translations[locale][id] ?? '';
      for (const placeholder of placeholders) {
        assert.ok(
          template.includes(`{${placeholder}}`),
          `${locale}:${id} lost placeholder {${placeholder}}`,
        );
      }
    }
  }
});
