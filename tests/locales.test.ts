import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  detectLocale,
  getLocaleInfo,
  isLocale,
  locales,
  LOCALE_CODES,
  resolveLocale,
} from '../src/index.ts';

test('resolveLocale normalizes aliases and regional variants', () => {
  const cases: readonly (readonly [string, string | undefined])[] = [
    ['en', 'en'],
    ['en-US', 'en'],
    ['EN_gb', 'en'],
    ['es', 'es'],
    ['es-MX', 'es'],
    ['es_419', 'es'],
    ['ES', 'es'],
    [' es ', 'es'],
    ['fr', 'fr'],
    ['fr-FR', 'fr'],
    ['fr_CA', 'fr'],
    ['pt', 'pt-BR'],
    ['pt-BR', 'pt-BR'],
    ['pt_BR', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['ru', 'ru'],
    ['ru-RU', 'ru'],
    ['zh', 'zh'],
    ['zh-CN', 'zh'],
    ['zh-Hans', 'zh'],
    ['zh_TW', 'zh'],
    ['zh-Hant-HK', 'zh'],
    ['de', undefined],
    ['ja-JP', undefined],
    ['', undefined],
    ['   ', undefined],
    ['C', undefined],
    ['POSIX', undefined],
  ];
  for (const [input, expected] of cases) {
    assert.equal(resolveLocale(input), expected, `resolveLocale(${JSON.stringify(input)})`);
  }
  assert.equal(resolveLocale(undefined), undefined);
  assert.equal(resolveLocale(null), undefined);
});

test('isLocale only accepts canonical locale codes', () => {
  for (const code of LOCALE_CODES) assert.equal(isLocale(code), true);
  for (const value of ['pt', 'zh-CN', 'ES', 'es-MX', '', undefined, null, 42]) {
    assert.equal(isLocale(value), false, `isLocale(${String(value)})`);
  }
});

test('getLocaleInfo resolves aliases and rejects unknown locales', () => {
  assert.equal(getLocaleInfo('es-MX')?.code, 'es');
  assert.equal(getLocaleInfo('pt')?.nativeName, 'Português (Brasil)');
  assert.equal(getLocaleInfo('zh-CN')?.code, 'zh');
  assert.equal(getLocaleInfo('fr_CA')?.code, 'fr');
  assert.equal(getLocaleInfo('de'), undefined);
  assert.equal(getLocaleInfo(''), undefined);
});

test('locales metadata matches LOCALE_CODES', () => {
  assert.deepEqual(
    locales.map((locale) => locale.code),
    [...LOCALE_CODES],
  );
  assert.equal(new Set(locales.map((locale) => locale.name)).size, locales.length);
  for (const locale of locales) {
    assert.ok(locale.name.length > 0);
    assert.ok(locale.nativeName.length > 0);
    assert.equal(locale.dir, 'ltr');
  }
});

test('detectLocale honors environment variable precedence', () => {
  assert.equal(
    detectLocale({
      NODELANG_LOCALE: 'es-MX',
      LC_ALL: 'fr_FR.UTF-8',
      LC_MESSAGES: 'zh_CN.UTF-8',
      LANG: 'ru_RU.UTF-8',
    }),
    'es',
  );
  assert.equal(
    detectLocale({ LC_ALL: 'fr_FR.UTF-8', LC_MESSAGES: 'zh_CN.UTF-8', LANG: 'ru_RU.UTF-8' }),
    'fr',
  );
  assert.equal(detectLocale({ LC_MESSAGES: 'zh_CN.UTF-8', LANG: 'ru_RU.UTF-8' }), 'zh');
  assert.equal(detectLocale({ LANG: 'ru_RU.UTF-8' }), 'ru');
  assert.equal(detectLocale({ LANG: 'pt_BR.UTF-8' }), 'pt-BR');
  assert.equal(detectLocale({ NODELANG_LOCALE: 'zh_CN.UTF-8' }), 'zh');
});

test('detectLocale skips empty or unsupported values', () => {
  assert.equal(
    detectLocale({ NODELANG_LOCALE: 'C', LC_ALL: 'POSIX', LANG: 'fr_FR.UTF-8' }),
    'fr',
  );
  assert.equal(
    detectLocale({ NODELANG_LOCALE: '', LC_ALL: '', LANG: '', LANGUAGE: 'de:es_MX:fr' }),
    'es',
  );
  assert.equal(detectLocale({ LANG: 'fr_FR.UTF-8', LANGUAGE: 'de:es' }), 'fr');
});

test('detectLocale always returns a supported locale', () => {
  const fromIntl = detectLocale({});
  assert.ok((LOCALE_CODES as readonly string[]).includes(fromIntl));
  const detected = detectLocale();
  assert.ok((LOCALE_CODES as readonly string[]).includes(detected));
});
