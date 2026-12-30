import type { ErrorSeed } from '../types.ts';

/**
 * JavaScript runtime errors thrown by V8 / Node without an `err.code`
 * (TypeError, ReferenceError, SyntaxError, JSON.parse, assertions...).
 *
 * Order matters: more specific templates must appear before generic ones
 * (e.g. JSON "Unexpected token ..." before "`{input}` is not valid JSON").
 */
export const runtimeErrors: readonly ErrorSeed[] = [
  {
    id: 'JS_CANNOT_READ_PROPERTIES',
    category: 'runtime',
    template: "Cannot read properties of {value} (reading '{property}')",
    aliases: ["Cannot read property '{property}' of {value}"],
  },
  {
    id: 'JS_CANNOT_SET_PROPERTIES',
    category: 'runtime',
    template: "Cannot set properties of {value} (setting '{property}')",
    aliases: ["Cannot set property '{property}' of {value}"],
  },
  {
    id: 'JS_NOT_A_FUNCTION',
    category: 'runtime',
    template: '{target} is not a function',
    aliases: ['{target} is not a function or its return value is not iterable'],
  },
  { id: 'JS_NOT_A_CONSTRUCTOR', category: 'runtime', template: '{target} is not a constructor' },
  { id: 'JS_NOT_DEFINED', category: 'runtime', template: '{name} is not defined' },
  {
    id: 'JS_NOT_ITERABLE',
    category: 'runtime',
    template: '{value} is not iterable',
    // Also matches "object null is not iterable (cannot read property Symbol(Symbol.iterator))".
    regex: /^(?:object )?(.+?) is not iterable(?: \(.+\))?$/,
  },
  { id: 'JS_CANNOT_CONVERT_TO_OBJECT', category: 'runtime', template: 'Cannot convert undefined or null to object' },
  {
    id: 'JS_CANNOT_DESTRUCTURE',
    category: 'runtime',
    template: "Cannot destructure property '{property}' of '{target}' as it is {value}.",
  },
  {
    id: 'JS_CANNOT_USE_IN_OPERATOR',
    category: 'runtime',
    template: "Cannot use 'in' operator to search for '{property}' in {value}",
  },
  {
    id: 'JS_PRIVATE_MEMBER',
    category: 'runtime',
    template: 'Cannot read private member {member} from an object whose class did not declare it',
  },
  { id: 'JS_ASSIGNMENT_TO_CONSTANT', category: 'runtime', template: 'Assignment to constant variable.' },
  { id: 'JS_MAX_CALL_STACK', category: 'runtime', template: 'Maximum call stack size exceeded' },
  { id: 'JS_INVALID_OR_UNEXPECTED_TOKEN', category: 'runtime', template: 'Invalid or unexpected token' },
  { id: 'JS_UNEXPECTED_END_OF_INPUT', category: 'runtime', template: 'Unexpected end of input' },
  { id: 'JS_INVALID_ARRAY_LENGTH', category: 'runtime', template: 'Invalid array length' },
  { id: 'JS_CANNOT_USE_IMPORT_OUTSIDE_MODULE', category: 'runtime', template: 'Cannot use import statement outside a module' },
  {
    id: 'JS_CLASS_WITHOUT_NEW',
    category: 'runtime',
    template: "Class constructor {name} cannot be invoked without 'new'",
  },
  {
    id: 'JS_CANNOT_ACCESS_BEFORE_INIT',
    category: 'runtime',
    template: "Cannot access '{name}' before initialization",
  },
  { id: 'JS_FETCH_FAILED', category: 'runtime', template: 'fetch failed' },

  // --- JSON.parse (specific first) ---------------------------------------
  { id: 'JS_UNEXPECTED_END_OF_JSON', category: 'runtime', template: 'Unexpected end of JSON input' },
  {
    id: 'JS_JSON_EXPECTED_PROPERTY_NAME',
    category: 'runtime',
    template: 'Expected double-quoted property name in JSON at position {position} (line {line} column {column})',
    aliases: ["Expected property name or '}' in JSON at position {position} (line {line} column {column})"],
  },
  {
    id: 'JS_JSON_UNEXPECTED_NON_WHITESPACE',
    category: 'runtime',
    template: 'Unexpected non-whitespace character after JSON at position {position} (line {line} column {column})',
  },
  {
    id: 'JS_JSON_BAD_ESCAPE',
    category: 'runtime',
    template: 'Bad escaped character in JSON at position {position} (line {line} column {column})',
  },
  {
    id: 'JS_JSON_UNEXPECTED_TOKEN',
    category: 'runtime',
    template: "Unexpected token '{token}', {input} is not valid JSON",
  },
  {
    // Older V8 / Node.js (< 20) JSON.parse phrasing.
    id: 'JS_JSON_UNEXPECTED_TOKEN_LEGACY',
    category: 'runtime',
    template: 'Unexpected token {token} in JSON at position {position}',
  },
  { id: 'JS_JSON_NOT_VALID', category: 'runtime', template: '{input} is not valid JSON' },
  // Generic V8 syntax error (must come after the JSON-specific templates above).
  { id: 'JS_UNEXPECTED_TOKEN', category: 'runtime', template: "Unexpected token '{token}'" },

  // --- Multi-line / prefix fragments (replace mode) ----------------------
  {
    id: 'JS_REQUIRE_NOT_DEFINED_IN_ESM',
    category: 'runtime',
    mode: 'replace',
    template: 'require is not defined in ES module scope, you can use import instead',
  },
  {
    id: 'JS_ASSERT_FALSY',
    category: 'runtime',
    mode: 'replace',
    template: 'The expression evaluated to a falsy value:',
  },
  {
    id: 'JS_ASSERT_STRICT_EQUAL',
    category: 'runtime',
    mode: 'replace',
    template: 'Expected values to be strictly equal:',
  },
  {
    id: 'JS_ASSERT_DEEP_EQUAL',
    category: 'runtime',
    mode: 'replace',
    template: 'Expected values to be strictly deep-equal:',
  },
];
