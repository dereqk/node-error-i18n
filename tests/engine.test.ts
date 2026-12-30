import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  catalog,
  createTranslator,
  getErrorDefinition,
  getTemplatePlaceholders,
  LOCALE_CODES,
  translateCode,
  translateError,
  translateErrorDetailed,
  translateMessage,
  translateMessageDetailed,
  VERSION,
} from '../src/index.ts';

const enoent = Object.assign(new Error("ENOENT: no such file or directory, open '/etc/foo'"), {
  code: 'ENOENT',
});

test('translateError translates a real ENOENT into every locale, preserving the path', () => {
  const expected: Readonly<Record<string, string>> = {
    es: "ENOENT: no existe el archivo o el directorio, open '/etc/foo'",
    fr: "ENOENT: aucun fichier ou dossier de ce type, open '/etc/foo'",
    'pt-BR': "ENOENT: nenhum arquivo ou diretório desse tipo, open '/etc/foo'",
    ru: "ENOENT: нет такого файла или каталога, open '/etc/foo'",
    zh: "ENOENT: 没有那个文件或目录, open '/etc/foo'",
  };
  for (const [locale, message] of Object.entries(expected)) {
    assert.equal(translateError(enoent, locale), message);
  }
});

test('translateErrorDetailed returns full metadata', () => {
  const detailed = translateErrorDetailed(enoent, 'es');
  assert.deepEqual(detailed, {
    id: 'ENOENT',
    code: 'ENOENT',
    category: 'filesystem',
    locale: 'es',
    message: "ENOENT: no existe el archivo o el directorio, open '/etc/foo'",
    originalMessage: "ENOENT: no such file or directory, open '/etc/foo'",
    translated: true,
    params: {},
    mode: 'replace',
  });
});

test('replace mode keeps the dynamic parts around the translated phrase', () => {
  const cases: readonly [string, string, string, string][] = [
    [
      'EADDRINUSE',
      'listen EADDRINUSE: address already in use 127.0.0.1:38921',
      'es',
      'listen EADDRINUSE: dirección ya en uso 127.0.0.1:38921',
    ],
    [
      'ECONNREFUSED',
      'connect ECONNREFUSED 127.0.0.1:1',
      'fr',
      'connexion refusée (ECONNREFUSED) 127.0.0.1:1',
    ],
    [
      'ENOTFOUND',
      'getaddrinfo ENOTFOUND example.invalid',
      'zh',
      '找不到主机名 (ENOTFOUND) example.invalid',
    ],
    [
      'ENOBUFS',
      'spawnSync /usr/bin/node ENOBUFS',
      'ru',
      'spawnSync /usr/bin/node ENOBUFS: нет доступного места в буфере',
    ],
    [
      'EACCES',
      "EACCES: permission denied, open '/etc/shadow'",
      'pt-BR',
      "EACCES: permissão negada, open '/etc/shadow'",
    ],
  ];
  for (const [code, original, locale, message] of cases) {
    const error = Object.assign(new Error(original), { code });
    const detailed = translateErrorDetailed(error, locale);
    assert.equal(detailed.message, message);
    assert.equal(detailed.translated, true);
    assert.equal(detailed.mode, 'replace');
    assert.equal(detailed.id, code);
    assert.equal(detailed.originalMessage, original);
  }
});

test('messages without a CODE: prefix still match coded templates', () => {
  const moduleResult = translateMessageDetailed(
    "Cannot find package 'express' imported from /app/index.js",
    'es',
  );
  assert.equal(moduleResult.id, 'ERR_MODULE_NOT_FOUND');
  // No "CODE:" prefix in the text, but the matched definition implies the code.
  assert.equal(moduleResult.code, 'ERR_MODULE_NOT_FOUND');
  assert.equal(moduleResult.category, 'module');
  assert.equal(moduleResult.locale, 'es');
  assert.equal(moduleResult.translated, true);
  assert.equal(moduleResult.mode, 'full');
  assert.equal(
    moduleResult.message,
    "No se encuentra el paquete o módulo 'express' importado desde /app/index.js",
  );
  assert.deepEqual(moduleResult.params, { module: 'express', parent: '/app/index.js' });

  assert.equal(
    translateMessage('The "path" argument must be of type string. Received type number (1)', 'fr'),
    'L\'argument "path" doit être de type string. Reçu : type number (1)',
  );
  assert.equal(
    translateMessage(
      'The first argument must be of type string or an instance of Buffer. Received type number (123)',
      'es',
    ),
    'El argumento "first" debe ser de tipo string or an instance of Buffer. Se recibió type number (123)',
  );
  assert.equal(
    translateMessage('Invalid character in header content ["x-test"]', 'zh'),
    'header content ["x-test"] 中包含无效字符',
  );
  assert.equal(
    translateMessage('Cannot set headers after they are sent to the client', 'fr'),
    'Impossible de modifier les en-têtes après leur envoi au client',
  );
  assert.equal(
    translateMessage('Header name must be a valid HTTP token ["x y"]', 'es'),
    'Header name debe ser un token HTTP válido ["x y"]',
  );
  assert.equal(
    translateMessage('The value of "offset" is out of range. It must be >= 0 and <= 1. Received 5', 'ru'),
    'Значение "offset" вне допустимого диапазона. Должно быть >= 0 and <= 1. Получено 5',
  );
  assert.equal(
    translateMessage('The "options.cwd" property must be of type string. Received type number (1)', 'pt-BR'),
    'O argumento "options.cwd" deve ser do tipo string. Recebido type number (1)',
  );
});

test('ERR_INVALID_ARG_VALUE omits the free-form English reason but keeps the rest', () => {
  const error = Object.assign(
    new Error("The argument 'encoding' is invalid encoding. Received 'bad-enc'"),
    { code: 'ERR_INVALID_ARG_VALUE' },
  );
  const detailed = translateErrorDetailed(error, 'es');
  assert.equal(detailed.message, "El argumento 'encoding' no es válido. Se recibió 'bad-enc'");
  assert.deepEqual(detailed.params, {
    name: 'encoding',
    reason: 'is invalid encoding',
    received: "'bad-enc'",
  });
});

test('replace-mode module errors keep trailing hints and suffixes', () => {
  const requireEsm =
    'require() of ES Module /app/node_modules/foo/index.js from /app/index.cjs not supported.\n' +
    'require() of ES modules is not supported.\n';
  const esm = translateMessageDetailed(requireEsm, 'es');
  assert.equal(esm.id, 'ERR_REQUIRE_ESM');
  assert.equal(
    esm.message,
    'require() del módulo ES /app/node_modules/foo/index.js desde /app/index.cjs no es compatible.\n' +
      'require() of ES modules is not supported.\n',
  );
  assert.deepEqual(esm.params, {
    module: '/app/node_modules/foo/index.js',
    parent: '/app/index.cjs',
  });

  const notExported =
    'Package subpath \'./sub.js\' is not defined by "exports" in /app/node_modules/fake-pkg/package.json imported from /app/probe4.mjs';
  const zh = translateMessageDetailed(notExported, 'zh');
  assert.equal(zh.id, 'ERR_PACKAGE_PATH_NOT_EXPORTED');
  assert.equal(zh.mode, 'replace');
  assert.equal(
    zh.message,
    '包子路径 \'./sub.js\' 未在 /app/node_modules/fake-pkg/package.json 的 "exports" 中定义 imported from /app/probe4.mjs',
  );
  assert.deepEqual(zh.params, {
    subpath: './sub.js',
    packagePath: '/app/node_modules/fake-pkg/package.json',
  });

  assert.equal(
    translateMessage('Package subpath \'./sub.js\' is not defined by "exports" in /pkg/package.json', 'es'),
    'La subruta del paquete \'./sub.js\' no está definida por "exports" en /pkg/package.json',
  );

  const scheme =
    'Only URLs with a scheme in: file, data, and node are supported by the default ESM loader. Received protocol \'ftp:\'';
  const schemeResult = translateMessageDetailed(scheme, 'zh');
  assert.equal(schemeResult.id, 'ERR_UNSUPPORTED_ESM_URL_SCHEME');
  assert.equal(
    schemeResult.message,
    "默认 ESM 加载器仅支持以下协议的 URL：file, data, and node. Received protocol 'ftp:'",
  );
  assert.deepEqual(schemeResult.params, { schemes: 'file, data, and node' });
});

test('English, unknown errors and unsupported locales are returned untouched', () => {
  assert.equal(translateError(enoent, 'en'), enoent.message);
  const english = translateErrorDetailed(enoent, 'en');
  assert.equal(english.translated, false);
  assert.equal(english.id, null);
  assert.equal(english.code, 'ENOENT');
  assert.equal(english.locale, 'en');
  assert.equal(english.message, enoent.message);
  assert.equal(english.category, null);
  assert.equal(english.mode, null);

  const unknown = translateErrorDetailed(new Error('Something went wrong'), 'es');
  assert.equal(unknown.translated, false);
  assert.equal(unknown.id, null);
  assert.equal(unknown.code, null);
  assert.equal(unknown.category, null);
  assert.equal(unknown.message, 'Something went wrong');
  assert.equal(unknown.locale, 'es');

  const wrongCode = Object.assign(new Error('Totally unknown failure'), { code: 'ENOENT' });
  const wrong = translateErrorDetailed(wrongCode, 'es');
  assert.equal(wrong.translated, false);
  assert.equal(wrong.id, null);
  assert.equal(wrong.code, 'ENOENT');
  assert.equal(wrong.message, 'Totally unknown failure');

  const unsupported = translateErrorDetailed(enoent, 'de');
  assert.equal(unsupported.locale, 'en');
  assert.equal(unsupported.translated, false);
  assert.equal(unsupported.message, enoent.message);

  const fallback = translateErrorDetailed(enoent, 'de', { fallbackLocale: 'fr' });
  assert.equal(fallback.locale, 'fr');
  assert.equal(fallback.translated, true);
  assert.equal(fallback.message, "ENOENT: aucun fichier ou dossier de ce type, open '/etc/foo'");
});

test('translateError accepts non-Error values', () => {
  assert.equal(translateError(42, 'es'), '42');
  assert.equal(translateError(null, 'es'), 'null');
  assert.equal(translateError(undefined, 'es'), 'undefined');
  assert.equal(translateError({}, 'es'), '[object Object]');
  assert.equal(translateError("Cannot find module 'x'", 'es'), "No se encuentra el módulo 'x'");
  assert.equal(
    translateError(
      { code: 'EACCES', message: "EACCES: permission denied, unlink '/x'" },
      'es',
    ),
    "EACCES: permiso denegado, unlink '/x'",
  );
  assert.equal(
    translateError({ code: 'EACCES', message: "EACCES: permission denied, unlink '/x'" }, 'fr'),
    "EACCES: permission refusée, unlink '/x'",
  );
  const empty = translateErrorDetailed(Object.assign(new Error(''), { code: 'ENOENT' }), 'es');
  assert.equal(empty.message, '');
  assert.equal(empty.translated, false);
});

test('partially compatible error codes still fall back to message matching', () => {
  const error = Object.assign(new Error('Cannot find module \'left-pad\''), {
    code: 'MODULE_NOT_FOUND',
  });
  assert.equal(translateError(error, 'es'), "No se encuentra el módulo 'left-pad'");

  const withAdvice = Object.assign(
    new Error(
      'The "path" argument must be of type string. Received type number (1)\n' +
        '    at extra hint',
    ),
    { code: 'ERR_INVALID_ARG_TYPE' },
  );
  const detailed = translateErrorDetailed(withAdvice, 'es');
  assert.equal(detailed.translated, false);
  assert.equal(detailed.message, withAdvice.message);
});

test('translateCode renders templates with and without params', () => {
  assert.equal(translateCode('ENOENT', 'es'), 'ENOENT: no existe el archivo o el directorio');
  assert.equal(translateCode('ENOENT', 'en'), 'ENOENT: no such file or directory');
  assert.equal(translateCode('ENOENT', 'es-MX'), 'ENOENT: no existe el archivo o el directorio');
  assert.equal(
    translateCode('ERR_INVALID_ARG_TYPE', 'es', { name: 'port', expected: 'number', received: 'string' }),
    'El argumento "port" debe ser de tipo number. Se recibió string',
  );
  assert.equal(
    translateCode('ERR_INVALID_ARG_TYPE', 'es'),
    'El argumento "{name}" debe ser de tipo {expected}. Se recibió {received}',
  );
  assert.equal(
    translateCode('ERR_INVALID_ARG_TYPE', 'es', { name: 'x' }),
    'El argumento "x" debe ser de tipo {expected}. Se recibió {received}',
  );
  assert.equal(translateCode('ERR_HTTP_INVALID_STATUS_CODE', 'es', { code: 999 }), 'Código de estado no válido: 999');
  assert.equal(translateCode('JS_NOT_DEFINED', 'fr', { name: 'abc' }), "abc n'est pas défini");
  assert.equal(translateCode('ERR_DOES_NOT_EXIST', 'es'), undefined);
  assert.equal(
    translateCode('ENOENT', 'en', undefined, { fallbackLocale: 'fr' }),
    'ENOENT: no such file or directory',
  );
});

test('createTranslator binds a locale and forwards options', () => {
  const t = createTranslator('es');
  assert.equal(t.locale, 'es');
  assert.equal(t.translate(enoent), "ENOENT: no existe el archivo o el directorio, open '/etc/foo'");
  assert.equal(t.translateDetailed(enoent).id, 'ENOENT');
  assert.equal(
    t.translateMessage("Cannot read properties of undefined (reading 'x')"),
    "No se pueden leer las propiedades de undefined (leyendo 'x')",
  );
  assert.equal(t.translateMessageDetailed("Cannot read properties of undefined (reading 'x')").id, 'JS_CANNOT_READ_PROPERTIES');
  assert.equal(t.translateCode('ENOENT'), 'ENOENT: no existe el archivo o el directorio');

  const detected = createTranslator();
  assert.ok((LOCALE_CODES as readonly string[]).includes(detected.locale));

  const fallback = createTranslator('xx', { fallbackLocale: 'fr' });
  assert.equal(fallback.locale, 'fr');
  assert.equal(fallback.translate(enoent), "ENOENT: aucun fichier ou dossier de ce type, open '/etc/foo'");
});

test('catalog helpers expose definitions, placeholders and the version', () => {
  assert.ok(catalog.length >= 100);
  const fs = getErrorDefinition('ENOENT');
  assert.equal(fs?.code, 'ENOENT');
  assert.equal(fs?.category, 'filesystem');
  assert.equal(fs?.mode, 'replace');
  const js = getErrorDefinition('JS_NOT_DEFINED');
  assert.equal(js?.id, 'JS_NOT_DEFINED');
  assert.equal(js?.code, undefined);
  assert.equal(js?.category, 'runtime');
  assert.equal(getErrorDefinition('ERR_DOES_NOT_EXIST'), undefined);

  assert.deepEqual(getTemplatePlaceholders('{a} {b} {a} {c1}'), ['a', 'b', 'c1']);
  assert.deepEqual(getTemplatePlaceholders('no placeholders'), []);
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
});
