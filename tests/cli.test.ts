import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { catalog, LOCALE_CODES, VERSION } from '../src/index.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, '..', 'src', 'cli.ts');

interface CliResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

function run(
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
): CliResult {
  const result = spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      NODELANG_LOCALE: '',
      LC_ALL: '',
      LC_MESSAGES: '',
      LANG: '',
      LANGUAGE: '',
      ...env,
    },
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

test('translates error codes', () => {
  assert.deepEqual(run(['ENOENT', '-l', 'es']), {
    status: 0,
    stdout: 'ENOENT: no existe el archivo o el directorio\n',
    stderr: '',
  });
  assert.equal(run(['EACCES', '--locale=fr']).stdout, 'EACCES: permission refusée\n');
  assert.equal(run(['-l', 'zh', 'ERR_HTTP_REQUEST_TIMEOUT']).stdout, '请求超时\n');
  assert.equal(run(['EADDRINUSE', '-l', 'pt-BR']).stdout, 'EADDRINUSE: endereço já em uso\n');
});

test('translates error messages', () => {
  assert.equal(
    run(["Cannot find module 'express'", '-l', 'fr']).stdout,
    "Impossible de trouver le module 'express'\n",
  );
  assert.equal(
    run(['Cannot read properties of undefined', "(reading 'x')", '-l', 'es']).stdout,
    "No se pueden leer las propiedades de undefined (leyendo 'x')\n",
  );
  assert.equal(
    run(['EACCES: permission denied, open /x', '-l', 'pt-BR']).stdout,
    'EACCES: permissão negada, open /x\n',
  );
});

test('fills placeholders when translating a code with --param', () => {
  assert.equal(
    run([
      'ERR_MODULE_NOT_FOUND',
      '-l',
      'zh',
      '--param',
      'module=left-pad',
      '--param',
      'parent=/app/index.js',
    ]).stdout,
    "找不到从 /app/index.js 导入的包或模块 'left-pad'\n",
  );
  assert.equal(
    run([
      'ERR_INVALID_ARG_TYPE',
      '-l',
      'es',
      '--param=name=port',
      '--param=expected=number',
      '--param=received=string',
    ]).stdout,
    'El argumento "port" debe ser de tipo number. Se recibió string\n',
  );
});

test('--json prints structured output for messages and codes', () => {
  const message = run(['ENOENT: no such file or directory, open /x', '-l', 'es', '--json']);
  assert.equal(message.status, 0);
  assert.deepEqual(JSON.parse(message.stdout), {
    id: 'ENOENT',
    code: 'ENOENT',
    category: 'filesystem',
    locale: 'es',
    message: 'ENOENT: no existe el archivo o el directorio, open /x',
    originalMessage: 'ENOENT: no such file or directory, open /x',
    translated: true,
    params: {},
    mode: 'replace',
  });

  const code = run(['ERR_HTTP_INVALID_STATUS_CODE', '-l', 'fr', '--json', '--param', 'code=500']);
  assert.equal(code.status, 0);
  assert.deepEqual(JSON.parse(code.stdout), {
    id: 'ERR_HTTP_INVALID_STATUS_CODE',
    code: 'ERR_HTTP_INVALID_STATUS_CODE',
    category: 'http',
    locale: 'fr',
    message: 'Code de statut invalide : 500',
    params: { code: '500' },
  });
});

test('--list prints the catalog and --list --json exposes metadata', () => {
  const text = run(['--list', '-l', 'es']);
  assert.equal(text.status, 0);
  const lines = text.stdout.trimEnd().split('\n');
  assert.equal(lines.length, catalog.length);
  assert.ok(lines.includes('ENOENT  [filesystem]  ENOENT: no existe el archivo o el directorio'));
  for (const line of lines) assert.match(line, /^\S+ {2}\[[a-z]+\] {2}/);

  const json = run(['--list', '-l', 'ru', '--json']);
  assert.equal(json.status, 0);
  const rows = JSON.parse(json.stdout) as { id: string; code: string | null; template: string }[];
  assert.equal(rows.length, catalog.length);
  const enoent = rows.find((row) => row.id === 'ENOENT');
  assert.equal(enoent?.code, 'ENOENT');
  assert.equal(enoent?.template, 'ENOENT: нет такого файла или каталога');
  const runtime = rows.find((row) => row.id === 'JS_NOT_DEFINED');
  assert.equal(runtime?.code, null);
  assert.equal(runtime?.template, '{name} не определён');
});

test('--locales lists supported locales', () => {
  const text = run(['--locales']);
  assert.equal(text.status, 0);
  assert.equal(text.stdout.trimEnd().split('\n').length, localesCount());
  for (const code of LOCALE_CODES) assert.ok(text.stdout.includes(code));

  const json = run(['--locales', '--json']);
  const parsed = JSON.parse(json.stdout) as { code: string; nativeName: string }[];
  assert.equal(parsed.length, localesCount());
  assert.ok(parsed.some((item) => item.code === 'pt-BR' && item.nativeName === 'Português (Brasil)'));
});

function localesCount(): number {
  return LOCALE_CODES.length;
}

test('--help and --version', () => {
  const help = run(['--help']);
  assert.equal(help.status, 0);
  assert.ok(help.stdout.includes('Usage:'));
  assert.ok(help.stdout.includes('node-error-i18n'));

  const version = run(['--version']);
  assert.equal(version.status, 0);
  assert.equal(version.stdout, `${VERSION}\n`);
});

test('unknown messages keep the original text and set a non-zero exit code', () => {
  const unknown = run(['Something completely unknown', '-l', 'es']);
  assert.equal(unknown.status, 1);
  assert.equal(unknown.stdout, 'Something completely unknown\n');

  const english = run(['Something completely unknown', '-l', 'en']);
  assert.equal(english.status, 0);
  assert.equal(english.stdout, 'Something completely unknown\n');

  const unknownCode = run(['ERR_NOT_A_REAL_CODE', '-l', 'es']);
  assert.equal(unknownCode.status, 1);
  assert.equal(unknownCode.stdout, 'ERR_NOT_A_REAL_CODE\n');
});

test('auto-detects the locale from the environment and warns on unsupported locales', () => {
  assert.equal(run(['ENOENT'], { NODELANG_LOCALE: 'ru' }).stdout, 'ENOENT: нет такого файла или каталога\n');
  const detected = run(['ENOENT', '--json'], { LANG: 'fr_FR.UTF-8' });
  assert.equal((JSON.parse(detected.stdout) as { locale: string }).locale, 'fr');

  const unsupported = run(['ENOENT', '-l', 'de'], { NODELANG_LOCALE: 'fr' });
  assert.equal(unsupported.status, 0);
  assert.equal(unsupported.stdout, 'ENOENT: aucun fichier ou dossier de ce type\n');
  assert.ok(unsupported.stderr.includes('unsupported locale "de", using "fr"'));

  const withFallback = run(['ENOENT', '-l', 'de', '--fallback', 'es']);
  assert.equal(withFallback.status, 0);
  assert.equal(withFallback.stdout, 'ENOENT: no existe el archivo o el directorio\n');
  assert.ok(withFallback.stderr.includes('unsupported locale "de", using "es"'));
});

test('usage errors exit with code 2', () => {
  const noArgs = run([]);
  assert.equal(noArgs.status, 2);
  assert.ok(noArgs.stderr.includes('Usage:'));

  const badOption = run(['--bogus']);
  assert.equal(badOption.status, 2);
  assert.ok(badOption.stderr.includes('Unknown option: --bogus'));

  const missingValue = run(['ENOENT', '-l']);
  assert.equal(missingValue.status, 2);
  assert.ok(missingValue.stderr.includes('Missing value for -l'));

  const badParam = run(['ERR_INVALID_ARG_TYPE', '--param', 'nope']);
  assert.equal(badParam.status, 2);
  assert.ok(badParam.stderr.includes('Invalid --param'));

  const afterDoubleDash = run(['--', '--help'], { NODELANG_LOCALE: 'es' });
  assert.equal(afterDoubleDash.status, 1);
  assert.equal(afterDoubleDash.stdout, '--help\n');
});
