# node-error-i18n

Translate Node.js error messages into Spanish, French, Brazilian Portuguese, Russian and Chinese.

[![npm version](https://img.shields.io/npm/v/node-error-i18n?style=flat-square&color=cb3837&logo=npm&logoColor=white)](https://www.npmjs.com/package/node-error-i18n)
[![license](https://img.shields.io/npm/l/node-error-i18n?style=flat-square&color=2ea44f)](https://github.com/dereqk/node-error-i18n/blob/main/LICENSE)
[![node](https://img.shields.io/node/v/node-error-i18n?style=flat-square&logo=node.js&logoColor=white)](https://github.com/dereqk/node-error-i18n/blob/main/package.json)
<!-- ALL-CONTRIBUTORS-BADGE:START - Do not remove or modify this section -->
[![All Contributors](https://img.shields.io/github/all-contributors/dereqk/node-error-i18n?color=ee8449&style=flat-square)](#contributors-)
<!-- ALL-CONTRIBUTORS-BADGE:END -->

```js
import fs from 'node:fs';
import { translateError } from 'node-error-i18n';

try {
  fs.readFileSync('/etc/foo');
} catch (error) {
  console.error(translateError(error, 'es'));
  // ENOENT: no existe el archivo o el directorio, open '/etc/foo'
}
```

## Installation

```sh
npm install node-error-i18n
```

Requires Node.js 18 or newer. Ships ESM and CommonJS builds with TypeScript types, and has no runtime dependencies.

## What it does

- Translates Node.js and libuv errors (`ENOENT`, `ECONNREFUSED`, `ERR_MODULE_NOT_FOUND`, `ERR_INVALID_ARG_TYPE`, …) as well as common V8 runtime errors (`TypeError`, `ReferenceError`, `SyntaxError`, `JSON.parse`, `assert`).
- Works with thrown `Error` objects (using `err.code` when available) and with plain English messages copied from logs.
- Preserves paths, ports, addresses and other dynamic values, and leaves unmatched parts of a message intact.
- Returns errors it does not know unchanged.
- Includes a CLI for translating codes or messages from the terminal.

The catalog contains 195 entries: 163 Node.js/libuv error codes and 32 runtime/V8 messages, with translations for `es`, `fr`, `pt-BR`, `ru` and `zh`.

## Usage

### Errors

```js
import { translateError, translateErrorDetailed } from 'node-error-i18n';

translateError(error, 'fr');
translateError(error, 'pt-BR');
translateError(error); // locale detected from the environment
```

`translateError` accepts any thrown value: an `Error`, a string, or an object with `message`/`code`. It returns the localized message, or the original message if there is no translation.

`translateErrorDetailed` returns the message plus metadata:

```js
const error = Object.assign(
  new Error('listen EADDRINUSE: address already in use 127.0.0.1:3000'),
  { code: 'EADDRINUSE' },
);

translateErrorDetailed(error, 'es');
// {
//   id: 'EADDRINUSE',
//   code: 'EADDRINUSE',
//   category: 'network',
//   locale: 'es',
//   message: 'listen EADDRINUSE: dirección ya en uso 127.0.0.1:3000',
//   originalMessage: 'listen EADDRINUSE: address already in use 127.0.0.1:3000',
//   translated: true,
//   params: {},
//   mode: 'replace'
// }
```

### Messages

Translate text copied from a log, with or without a `CODE:` prefix:

```js
import { translateMessage } from 'node-error-i18n';

translateMessage("Cannot find module 'express'", 'fr');
// Impossible de trouver le module 'express'

translateMessage("Cannot read properties of undefined (reading 'x')", 'zh');
// 无法读取 undefined 的属性（正在读取 'x'）
```

### Codes and templates

Use `translateCode` to render a catalog entry directly. Missing placeholders are left as `{name}`:

```js
import { translateCode } from 'node-error-i18n';

translateCode('ENOENT', 'ru');
// ENOENT: нет такого файла или каталога

translateCode('ERR_INVALID_ARG_TYPE', 'es', {
  name: 'port',
  expected: 'number',
  received: 'string',
});
// El argumento "port" debe ser de tipo number. Se recibió string
```

Unknown codes return `undefined`.

### Translator instances

```js
import { createTranslator } from 'node-error-i18n';

const t = createTranslator('pt-BR');

t.locale; // 'pt-BR'
t.translate(error);
t.translateDetailed(error);
t.translateMessage(message);
t.translateMessageDetailed(message);
t.translateCode('ENOENT');
```

## API

| Export | Returns | Description |
| --- | --- | --- |
| `translateError(error, locale?, options?)` | `string` | Translates a thrown value. |
| `translateErrorDetailed(error, locale?, options?)` | `TranslationResult` | Same, with match metadata. |
| `translateMessage(message, locale?, options?)` | `string` | Translates a raw English message. |
| `translateMessageDetailed(message, locale?, options?)` | `TranslationResult` | Same, with match metadata. |
| `translateCode(code, locale?, params?, options?)` | `string \| undefined` | Renders a catalog template. |
| `createTranslator(locale?, options?)` | `Translator` | Binds a locale to the functions above. |
| `resolveLocale(value)` | `Locale \| undefined` | Normalizes a locale string. |
| `detectLocale(env?)` | `Locale` | Detects the locale from env vars or `Intl`. |
| `isLocale(value)` | `boolean` | Checks for a canonical locale code. |
| `getLocaleInfo(code)` | `LocaleInfo \| undefined` | Name, native name and text direction. |
| `getErrorDefinition(codeOrId)` | `ErrorDefinition \| undefined` | Looks up a catalog entry. |
| `getTemplatePlaceholders(template)` | `string[]` | Lists placeholder names in order. |
| `locales`, `LOCALE_CODES` | — | Supported locales. |
| `catalog`, `translations` | — | Full catalog and translation tables. |
| `VERSION` | `string` | Package version. |

`locale` can be omitted anywhere to auto-detect it. `options.fallbackLocale` sets the fallback used for unsupported locales (default `'en'`).

Types: `Locale`, `LocaleInput`, `LocaleInfo`, `TranslationResult`, `TranslateOptions`, `Translator`, `ErrorCategory`, `MatchMode`, `ErrorDefinition`, `ErrorSeed`, `TranslationTable`.

## Locales

| Code | Language | Regional variants |
| --- | --- | --- |
| `en` | English (source language) | `en-US`, `en-GB`, … |
| `es` | Español | `es-MX`, `es-419`, … |
| `fr` | Français | `fr-CA`, `fr-FR`, … |
| `pt-BR` | Português (Brasil) | `pt`, `pt-PT`, … |
| `ru` | Русский | `ru-RU`, … |
| `zh` | 简体中文 | `zh-CN`, `zh-TW`, `zh-Hans`, … |

When `locale` is not specified, it is detected from the first non-empty variable among `NODELANG_LOCALE`, `LC_ALL`, `LC_MESSAGES`, `LANG` and `LANGUAGE`, then from `Intl`, falling back to `en`.

## CLI

```sh
node-error-i18n <code | message> [options]
node-error-i18n --list [-l <locale>]
node-error-i18n --locales
```

| Option | Description |
| --- | --- |
| `-l, --locale <locale>` | Target locale (default: auto-detect). |
| `--fallback <locale>` | Fallback locale when the requested locale is unsupported. |
| `--param <key=value>` | Placeholder value for a code; repeatable. |
| `--json` | Print JSON. |
| `--list` | Print the catalog. |
| `--locales` | List supported locales. |
| `-h, --help`, `-v, --version` | Show help or version. |

```sh
$ node-error-i18n ENOENT -l es
ENOENT: no existe el archivo o el directorio

$ node-error-i18n "Cannot find module 'express'" -l fr
Impossible de trouver le module 'express'

$ node-error-i18n ERR_MODULE_NOT_FOUND -l zh --param module=left-pad --param parent=/app/index.js
找不到从 /app/index.js 导入的包或模块 'left-pad'

$ node-error-i18n --list -l ru | head -3
EACCES  [filesystem]  EACCES: в доступе отказано
ENOENT  [filesystem]  ENOENT: нет такого файла или каталога
EEXIST  [filesystem]  EEXIST: файл уже существует
```

Exit status is `0` when a message is translated (or when the target locale is `en`), `1` when the input is unknown, and `2` for usage errors.

## Catalog

| Category | Entries | Examples |
| --- | --- | --- |
| filesystem | 38 | `ENOENT`, `EACCES`, `EEXIST`, `EISDIR`, `ENOSPC` |
| runtime | 34 | property access errors, `JSON.parse`, `assert`, `fetch failed` |
| network | 33 | `ECONNREFUSED`, `ECONNRESET`, `ETIMEDOUT`, `EADDRINUSE`, `ENOTFOUND` |
| validation | 23 | `ERR_INVALID_ARG_TYPE`, `ERR_OUT_OF_RANGE`, `ERR_INVALID_URL` |
| crypto | 16 | `ERR_CRYPTO_INVALID_DIGEST`, `ERR_CRYPTO_HASH_FINALIZED` |
| http | 16 | `ERR_HTTP_HEADERS_SENT`, `ERR_HTTP_INVALID_STATUS_CODE` |
| module | 13 | `MODULE_NOT_FOUND`, `ERR_MODULE_NOT_FOUND`, `ERR_REQUIRE_ESM` |
| stream | 11 | `ERR_STREAM_WRITE_AFTER_END`, `ERR_MULTIPLE_CALLBACK` |
| process | 10 | `ERR_CHILD_PROCESS_STDIO_MAXBUFFER`, `ERR_IPC_CHANNEL_CLOSED` |
| other | 1 | `ERR_UNHANDLED_ERROR` |

Run `node-error-i18n --list` to see every entry and its template.

## Development

```sh
npm install
npm run build      # dist/esm + dist/cjs
npm test
npm run typecheck
```

The source files and tests use TypeScript and run directly with Node 24+ (or 22.6+ with type stripping). The published builds target Node 18+.

## Contributing

Bug reports and pull requests are welcome in the [GitHub repository](https://github.com/dereqk/node-error-i18n).

## Contributors ✨

Thanks goes to these wonderful people ([emoji key](https://allcontributors.org/docs/en/emoji-key)):

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/dereqk"><img src="https://avatars.githubusercontent.com/u/218494831?v=4&size=100" width="100px" height="100px" alt="dereck"/><br /><sub><b>dereck</b></sub></a><br /><a href="https://github.com/dereqk/node-error-i18n/commits?author=dereqk" title="Code">💻</a> <a href="https://github.com/dereqk/node-error-i18n/commits?author=dereqk" title="Documentation">📖</a> <a href="#maintenance-dereqk" title="Maintenance">🚧</a> <a href="https://github.com/dereqk/node-error-i18n/commits?author=dereqk" title="Tests">⚠️</a> <a href="#infra-dereqk" title="Infrastructure (Hosting, Build-Tools, etc)">🚇</a></td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td align="center" size="13px" colspan="7">
        <img src="https://raw.githubusercontent.com/all-contributors/cli/1b8533af435da9854653492b1327a23a4dbd0a10/assets/logo-small.svg" alt="All Contributors logo: a purple laurel wreath around a star" />
        <a href="https://all-contributors.js.org/docs/en/bot/usage">Add your contributions</a>
      </td>
    </tr>
  </tfoot>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

## License

MIT
