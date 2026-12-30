#!/usr/bin/env node
import {
  catalog,
  detectLocale,
  getErrorDefinition,
  locales,
  resolveLocale,
  translateCode,
  translateMessageDetailed,
  VERSION,
} from './index.ts';
import type { Locale } from './types.ts';

interface CliOptions {
  readonly positional: string[];
  locale?: string;
  fallbackLocale?: string;
  readonly params: Record<string, string>;
  json: boolean;
  list: boolean;
  listLocales: boolean;
  help: boolean;
  version: boolean;
}

const USAGE = `node-error-i18n ${VERSION} — translate Node.js error messages

Usage:
  node-error-i18n <code | message> [options]
  node-error-i18n --list [--locale <locale>]
  node-error-i18n --locales

Arguments:
  code | message        An error code (e.g. ENOENT, ERR_MODULE_NOT_FOUND) or an English message

Options:
  -l, --locale <locale>   Target locale: en, es, fr, pt-BR, ru, zh (default: auto-detect)
      --fallback <locale> Fallback locale when a translation is missing (default: en)
      --param <key=value> Placeholder value when translating a code (repeatable)
      --json              Print machine-readable JSON
      --list              List supported error codes and templates
      --locales           List supported locales
  -h, --help              Show this help
  -v, --version           Show the version

Examples:
  node-error-i18n ENOENT -l es
  node-error-i18n "Cannot find module 'express'" -l fr
  node-error-i18n ERR_MODULE_NOT_FOUND -l zh --param module=foo --param parent=/app/index.js
  node-error-i18n --list -l ru
`;

class UsageError extends Error {}

function parseArgs(argv: readonly string[]): CliOptions {
  const positional: string[] = [];
  const params: Record<string, string> = {};
  const options: {
    locale?: string;
    fallbackLocale?: string;
    json: boolean;
    list: boolean;
    listLocales: boolean;
    help: boolean;
    version: boolean;
  } = { json: false, list: false, listLocales: false, help: false, version: false };

  let index = 0;
  let optionsEnded = false;

  const nextValue = (flag: string): string => {
    const value = argv[index];
    if (value === undefined) throw new UsageError(`Missing value for ${flag}`);
    index += 1;
    return value;
  };

  while (index < argv.length) {
    const arg = argv[index];
    index += 1;
    if (arg === undefined) continue;

    if (optionsEnded || !arg.startsWith('-') || arg === '-') {
      positional.push(arg);
      continue;
    }
    if (arg === '--') {
      optionsEnded = true;
      continue;
    }

    const eq = arg.startsWith('--') ? arg.indexOf('=') : -1;
    const flag = eq === -1 ? arg : arg.slice(0, eq);
    const inlineValue = eq === -1 ? undefined : arg.slice(eq + 1);

    const take = (): string => {
      if (inlineValue !== undefined) return inlineValue;
      return nextValue(flag);
    };

    switch (flag) {
      case '-l':
      case '--locale':
        options.locale = take();
        break;
      case '--fallback':
      case '--fallback-locale':
        options.fallbackLocale = take();
        break;
      case '--param': {
        const raw = take();
        const separator = raw.indexOf('=');
        if (separator <= 0) throw new UsageError(`Invalid --param "${raw}", expected key=value`);
        params[raw.slice(0, separator)] = raw.slice(separator + 1);
        break;
      }
      case '--json':
        options.json = true;
        break;
      case '--list':
        options.list = true;
        break;
      case '--locales':
        options.listLocales = true;
        break;
      case '-h':
      case '--help':
        options.help = true;
        break;
      case '-v':
      case '--version':
        options.version = true;
        break;
      default:
        throw new UsageError(`Unknown option: ${flag}`);
    }
  }

  return { positional, params, ...options };
}

function print(text: string): void {
  process.stdout.write(`${text}\n`);
}

function fail(text: string, code = 1): void {
  process.stdout.write(`${text}\n`);
  process.exitCode = code;
}

function toJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function printLocales(json: boolean): void {
  if (json) {
    print(toJson(locales));
    return;
  }
  const width = Math.max(...locales.map((locale) => locale.code.length));
  for (const locale of locales) {
    print(`${locale.code.padEnd(width)}  ${locale.nativeName} (${locale.name})`);
  }
}

function printCatalog(locale: Locale, json: boolean): void {
  if (json) {
    const rows = catalog.map((def) => ({
      id: def.id,
      code: def.code ?? null,
      category: def.category,
      template: translateCode(def.code ?? def.id, locale) ?? def.template,
    }));
    print(toJson(rows));
    return;
  }
  for (const def of catalog) {
    const template = translateCode(def.code ?? def.id, locale) ?? def.template;
    print(`${def.id}  [${def.category}]  ${template}`);
  }
}

function main(argv: readonly string[]): void {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Error: ${message}\n\nRun "node-error-i18n --help" for usage.\n`);
    process.exitCode = 2;
    return;
  }

  if (options.help) {
    process.stdout.write(USAGE);
    return;
  }
  if (options.version) {
    print(VERSION);
    return;
  }

  const detected = detectLocale();
  const requested = options.locale === undefined ? undefined : resolveLocale(options.locale);
  const fallback =
    options.fallbackLocale === undefined ? undefined : resolveLocale(options.fallbackLocale);
  const locale = options.locale === undefined ? detected : (requested ?? fallback ?? detected);
  if (options.locale !== undefined && requested === undefined) {
    process.stderr.write(
      `Warning: unsupported locale "${options.locale}", using "${locale}".\nSupported: ${locales
        .map((item) => item.code)
        .join(', ')}\n`,
    );
  }

  if (options.listLocales) {
    printLocales(options.json);
    return;
  }
  if (options.list) {
    printCatalog(locale, options.json);
    return;
  }

  const input = options.positional.join(' ').trim();
  if (input.length === 0) {
    process.stderr.write(USAGE);
    process.exitCode = 2;
    return;
  }

  const definition = getErrorDefinition(input);
  if (definition !== undefined) {
    const message = translateCode(input, locale, options.params, {
      fallbackLocale: options.fallbackLocale,
    });
    if (message === undefined) {
      fail(`Unknown error code: ${input}`);
      return;
    }
    if (options.json) {
      print(
        toJson({
          id: definition.id,
          code: definition.code ?? null,
          category: definition.category,
          locale,
          message,
          params: options.params,
        }),
      );
    } else {
      print(message);
    }
    return;
  }

  const result = translateMessageDetailed(input, locale, {
    fallbackLocale: options.fallbackLocale,
  });
  if (options.json) {
    print(toJson(result));
  } else {
    print(result.message);
  }
  if (!result.translated && result.locale !== 'en') process.exitCode = 1;
}

// Exit quietly when the output is piped to a command that closes early (e.g. `| head`).
process.stdout.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EPIPE') process.exit(0);
  throw error;
});

main(process.argv.slice(2));
