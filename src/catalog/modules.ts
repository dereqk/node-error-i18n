import type { ErrorSeed } from '../types.ts';

export const moduleErrors: readonly ErrorSeed[] = [
  {
    code: 'MODULE_NOT_FOUND',
    category: 'module',
    template: "Cannot find module '{module}'",
    // CommonJS errors append a "\nRequire stack:\n- ..." block to the message.
    regex: /^Cannot find module '(.+?)'(?:\r?\nRequire stack:\r?\n[\s\S]*)?$/,
  },
  {
    code: 'ERR_MODULE_NOT_FOUND',
    category: 'module',
    template: "Cannot find package '{module}' imported from {parent}",
    aliases: ["Cannot find module '{module}' imported from {parent}"],
  },
  {
    code: 'ERR_UNKNOWN_FILE_EXTENSION',
    category: 'module',
    template: 'Unknown file extension "{extension}" for {path}',
  },
  {
    code: 'ERR_UNSUPPORTED_DIR_IMPORT',
    category: 'module',
    template: "Directory import '{directory}' is not supported resolving ES modules imported from {parent}",
  },
  {
    code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    category: 'module',
    template: "Package subpath '{subpath}' is not defined by \"exports\" in {packagePath}",
    // Keep a trailing " imported from <parent>" suffix untouched.
    mode: 'replace',
    regex: /^Package subpath '(.+?)' is not defined by "exports" in (.+?)(?= imported from |$)/,
  },
  {
    code: 'ERR_UNKNOWN_BUILTIN_MODULE',
    category: 'module',
    template: 'No such built-in module: {specifier}',
  },
  {
    code: 'ERR_UNKNOWN_MODULE_FORMAT',
    category: 'module',
    template: 'Unknown module format: {format} for URL {url}',
  },
  {
    code: 'ERR_UNSUPPORTED_ESM_URL_SCHEME',
    category: 'module',
    mode: 'replace',
    template: 'Only URLs with a scheme in: {schemes} are supported by the default ESM loader',
    regex: /Only URLs with a scheme in: (.+?) are supported by the default ESM loader/,
  },
  {
    code: 'ERR_REQUIRE_ESM',
    category: 'module',
    mode: 'replace',
    template: 'require() of ES Module {module} from {parent} not supported.',
    regex: /require\(\) of ES Module (.+?) from (.+?) not supported\./,
  },
  {
    code: 'ERR_REQUIRE_ASYNC_MODULE',
    category: 'module',
    mode: 'replace',
    template: 'require() cannot be used on an ESM graph with top-level await. Use import() instead.',
  },
  {
    code: 'ERR_UNSUPPORTED_RESOLVE_REQUEST',
    category: 'module',
    template:
      'Failed to resolve module specifier "{specifier}" from "{parent}": Invalid relative URL or base scheme is not hierarchical.',
  },
  { code: 'ERR_NO_TYPESCRIPT', category: 'module', template: 'Node.js is not compiled with TypeScript support' },
  {
    code: 'ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING',
    category: 'module',
    template: 'Stripping types is currently unsupported for files under node_modules, for "{path}"',
  },
];
