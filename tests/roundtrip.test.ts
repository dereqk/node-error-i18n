import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  catalog,
  translateCode,
  translateMessageDetailed,
  translations,
} from '../src/index.ts';
import type { Locale } from '../src/index.ts';

const TRANSLATED_LOCALES: readonly Exclude<Locale, 'en'>[] = ['es', 'fr', 'pt-BR', 'ru', 'zh'];

/** Replace each placeholder with a distinct value: val0, val1, ... */
function fill(template: string): { readonly text: string; readonly params: Record<string, string> } {
  const params: Record<string, string> = {};
  const text = template.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_match, name: string) => {
    let value = params[name];
    if (value === undefined) {
      value = `val${Object.keys(params).length}`;
      params[name] = value;
    }
    return value;
  });
  return { text, params };
}

test('every full-mode template is translated by message alone in every locale', () => {
  for (const locale of TRANSLATED_LOCALES) {
    for (const def of catalog) {
      if ((def.mode ?? 'full') !== 'full') continue;
      const { text, params } = fill(def.template);
      const result = translateMessageDetailed(text, locale);
      assert.equal(result.translated, true, `${locale}: ${def.id} was not recognized from "${text}"`);
      assert.equal(result.id, def.id, `${locale}: "${text}" matched ${result.id} instead of ${def.id}`);
      assert.equal(result.locale, locale);
      assert.equal(result.mode, 'full');
      assert.deepEqual(result.params, params, `${locale}: wrong params for ${def.id}`);

      const expected = translateCode(def.code ?? def.id, locale, params);
      assert.equal(result.message, expected, `${locale}: unexpected output for ${def.id}`);
      assert.notEqual(result.message, text);
    }
  }
});

test('every replace-mode template is translated by message alone in every locale', () => {
  for (const locale of TRANSLATED_LOCALES) {
    for (const def of catalog) {
      if ((def.mode ?? 'full') !== 'replace') continue;
      const { text } = fill(def.template);
      const result = translateMessageDetailed(text, locale);
      assert.equal(result.translated, true, `${locale}: ${def.id} was not recognized from "${text}"`);
      assert.equal(result.id, def.id, `${locale}: "${text}" matched ${result.id} instead of ${def.id}`);
      assert.equal(result.mode, 'replace');
      assert.notEqual(result.message, text);
    }
  }
});

test('every alias is recognized as its definition in every locale', () => {
  let aliasCount = 0;
  for (const locale of TRANSLATED_LOCALES) {
    for (const def of catalog) {
      for (const alias of def.aliases ?? []) {
        if (locale === TRANSLATED_LOCALES[0]) aliasCount += 1;
        const { text } = fill(alias);
        const result = translateMessageDetailed(text, locale);
        assert.equal(result.translated, true, `${locale}: alias "${text}" of ${def.id} was not translated`);
        assert.equal(result.id, def.id, `${locale}: alias "${text}" matched ${result.id} instead of ${def.id}`);
      }
    }
  }
  assert.ok(aliasCount > 20, `expected a good number of aliases, got ${aliasCount}`);
});

test('translateCode exposes the localized template for every entry', () => {
  for (const locale of TRANSLATED_LOCALES) {
    for (const def of catalog) {
      const template = translateCode(def.code ?? def.id, locale);
      assert.ok(typeof template === 'string' && template.length > 0, `${locale}:${def.id}`);
      assert.equal(template, translations[locale][def.id], `${locale}:${def.id}`);
    }
  }
});
