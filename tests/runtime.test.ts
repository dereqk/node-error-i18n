import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import {
  translateErrorDetailed,
  translateMessageDetailed,
} from '../src/index.ts';

const require = createRequire(import.meta.url);

function capture(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('Expected the function to throw');
}

test('V8 TypeError messages for property access and calls', () => {
  const read = translateErrorDetailed(
    capture(() => {
      const value: any = undefined;
      return value.foo;
    }),
    'es',
  );
  assert.equal(read.id, 'JS_CANNOT_READ_PROPERTIES');
  assert.equal(read.code, null);
  assert.equal(read.category, 'runtime');
  assert.equal(read.locale, 'es');
  assert.equal(read.translated, true);
  assert.equal(read.mode, 'full');
  assert.deepEqual(read.params, { value: 'undefined', property: 'foo' });
  assert.equal(read.message, "No se pueden leer las propiedades de undefined (leyendo 'foo')");

  const legacy = translateMessageDetailed("Cannot read property 'foo' of null", 'es');
  assert.equal(legacy.id, 'JS_CANNOT_READ_PROPERTIES');
  assert.deepEqual(legacy.params, { property: 'foo', value: 'null' });
  assert.equal(legacy.message, "No se pueden leer las propiedades de null (leyendo 'foo')");

  const write = translateErrorDetailed(
    capture(() => {
      const value: any = undefined;
      value.bar = 1;
    }),
    'es',
  );
  assert.equal(write.id, 'JS_CANNOT_SET_PROPERTIES');
  assert.deepEqual(write.params, { value: 'undefined', property: 'bar' });
  assert.equal(write.message, "No se pueden establecer las propiedades de undefined (estableciendo 'bar')");

  const call = translateErrorDetailed(capture(() => (undefined as any)()), 'es');
  assert.equal(call.id, 'JS_NOT_A_FUNCTION');
  assert.deepEqual(call.params, { target: 'undefined' });
  assert.equal(call.message, 'undefined no es una función');

  const construct = translateErrorDetailed(capture(() => new (undefined as any)()), 'es');
  assert.equal(construct.id, 'JS_NOT_A_CONSTRUCTOR');
  assert.equal(construct.message, 'undefined no es un constructor');
});

test('ReferenceError, TDZ, class invocation and other V8 errors', () => {
  const notDefined = translateErrorDetailed(
    capture(() => new Function('return someUndefinedIdentifier;')()),
    'es',
  );
  assert.equal(notDefined.id, 'JS_NOT_DEFINED');
  assert.deepEqual(notDefined.params, { name: 'someUndefinedIdentifier' });
  assert.equal(notDefined.message, 'someUndefinedIdentifier no está definido');

  const tdz = translateErrorDetailed(
    capture(() => new Function('value; let value = 1;')()),
    'es',
  );
  assert.equal(tdz.id, 'JS_CANNOT_ACCESS_BEFORE_INIT');
  assert.deepEqual(tdz.params, { name: 'value' });
  assert.equal(tdz.message, "No se puede acceder a 'value' antes de su inicialización");

  const constant = translateErrorDetailed(
    capture(() => new Function('const value = 1; value = 2;')()),
    'es',
  );
  assert.equal(constant.id, 'JS_ASSIGNMENT_TO_CONSTANT');
  assert.equal(constant.message, 'Asignación a una variable constante.');

  const withoutNew = translateErrorDetailed(
    capture(() => {
      class Foo {}
      return (Foo as any)();
    }),
    'fr',
  );
  assert.equal(withoutNew.id, 'JS_CLASS_WITHOUT_NEW');
  assert.deepEqual(withoutNew.params, { name: 'Foo' });
  assert.equal(withoutNew.message, "Le constructeur de classe Foo ne peut pas être invoqué sans 'new'");

  const arrayLength = translateErrorDetailed(capture(() => new Array(-1)), 'es');
  assert.equal(arrayLength.id, 'JS_INVALID_ARRAY_LENGTH');
  assert.equal(arrayLength.message, 'Longitud de matriz no válida');

  const stack = translateErrorDetailed(
    capture(() => {
      const recurse = (): void => recurse();
      recurse();
    }),
    'es',
  );
  assert.equal(stack.id, 'JS_MAX_CALL_STACK');
  assert.equal(stack.category, 'runtime');
  assert.equal(stack.message, 'Se excedió el tamaño máximo de la pila de llamadas');

  const importOutside = translateErrorDetailed(
    capture(() => vm.runInThisContext('import x from "y"')),
    'es',
  );
  assert.equal(importOutside.id, 'JS_CANNOT_USE_IMPORT_OUTSIDE_MODULE');
  assert.equal(importOutside.message, 'No se puede usar la sentencia import fuera de un módulo');
});

test('destructuring, in operator, iterables and object conversion', () => {
  const destructure = translateErrorDetailed(
    capture(() => {
      const { a } = null as any;
      return a;
    }),
    'es',
  );
  assert.equal(destructure.id, 'JS_CANNOT_DESTRUCTURE');
  assert.deepEqual(destructure.params, { property: 'a', target: 'null', value: 'null' });
  assert.equal(destructure.message, "No se puede desestructurar la propiedad 'a' de 'null' porque es null.");

  const inOperator = translateErrorDetailed(capture(() => 'a' in (null as any)), 'es');
  assert.equal(inOperator.id, 'JS_CANNOT_USE_IN_OPERATOR');
  assert.deepEqual(inOperator.params, { property: 'a', value: 'null' });
  assert.equal(inOperator.message, "No se puede usar el operador 'in' para buscar 'a' en null");

  const spread = translateErrorDetailed(capture(() => [...(undefined as any)]), 'es');
  assert.equal(spread.id, 'JS_NOT_ITERABLE');
  assert.deepEqual(spread.params, { value: 'undefined' });
  assert.equal(spread.message, 'undefined no es iterable');

  const v8Iterable = translateMessageDetailed(
    'object null is not iterable (cannot read property Symbol(Symbol.iterator))',
    'es',
  );
  assert.equal(v8Iterable.id, 'JS_NOT_ITERABLE');
  assert.deepEqual(v8Iterable.params, { value: 'null' });
  assert.equal(v8Iterable.message, 'null no es iterable');

  const convert = translateErrorDetailed(capture(() => Object.keys(undefined as any)), 'es');
  assert.equal(convert.id, 'JS_CANNOT_CONVERT_TO_OBJECT');
  assert.equal(convert.message, 'No se puede convertir undefined o null a objeto');
});

test('JSON.parse messages, current and legacy V8 phrasing', () => {
  const real = translateErrorDetailed(capture(() => JSON.parse('{"a":}')), 'fr');
  assert.equal(real.translated, true);
  assert.ok(real.id === 'JS_JSON_UNEXPECTED_TOKEN' || real.id === 'JS_JSON_UNEXPECTED_TOKEN_LEGACY');
  assert.notEqual(real.message, real.originalMessage);
  assert.match(real.message, /JSON/);

  const token = translateMessageDetailed(
    'Unexpected token \'}\', "{"a":}" is not valid JSON',
    'fr',
  );
  assert.equal(token.id, 'JS_JSON_UNEXPECTED_TOKEN');
  assert.deepEqual(token.params, { token: '}', input: '"{"a":}"' });
  assert.equal(token.message, "Jeton inattendu '}', \"{\"a\":}\" n'est pas un JSON valide");

  const legacy = translateMessageDetailed('Unexpected token } in JSON at position 6', 'es');
  assert.equal(legacy.id, 'JS_JSON_UNEXPECTED_TOKEN_LEGACY');
  assert.deepEqual(legacy.params, { token: '}', position: '6' });
  assert.equal(legacy.message, 'Token inesperado } en JSON en la posición 6');

  const generic = translateMessageDetailed("Unexpected token '}'", 'es');
  assert.equal(generic.id, 'JS_UNEXPECTED_TOKEN');
  assert.deepEqual(generic.params, { token: '}' });
  assert.equal(generic.message, "Token inesperado '}'");

  const empty = translateErrorDetailed(capture(() => JSON.parse('')), 'es');
  assert.equal(empty.id, 'JS_UNEXPECTED_END_OF_JSON');
  assert.equal(empty.message, 'Fin de entrada JSON inesperado');

  const propertyName = translateMessageDetailed(
    "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
    'zh',
  );
  assert.equal(propertyName.id, 'JS_JSON_EXPECTED_PROPERTY_NAME');
  assert.deepEqual(propertyName.params, { position: '1', line: '1', column: '2' });
  assert.equal(propertyName.message, 'JSON 中位置 1（第 1 行第 2 列）处应为双引号括起的属性名');

  const doubleQuoted = translateMessageDetailed(
    'Expected double-quoted property name in JSON at position 1 (line 1 column 2)',
    'es',
  );
  assert.equal(doubleQuoted.id, 'JS_JSON_EXPECTED_PROPERTY_NAME');
  assert.equal(
    doubleQuoted.message,
    'Se esperaba un nombre de propiedad entre comillas dobles en JSON en la posición 1 (línea 1, columna 2)',
  );

  const trailing = translateMessageDetailed(
    'Unexpected non-whitespace character after JSON at position 3 (line 1 column 4)',
    'ru',
  );
  assert.equal(trailing.id, 'JS_JSON_UNEXPECTED_NON_WHITESPACE');
  assert.deepEqual(trailing.params, { position: '3', line: '1', column: '4' });
  assert.equal(
    trailing.message,
    'Неожиданный символ, отличный от пробельного, после JSON на позиции 3 (строка 1, столбец 4)',
  );

  const escape = translateMessageDetailed(
    'Bad escaped character in JSON at position 2 (line 1 column 3)',
    'pt-BR',
  );
  assert.equal(escape.id, 'JS_JSON_BAD_ESCAPE');
  assert.equal(escape.message, 'Caractere de escape inválido no JSON na posição 2 (linha 1, coluna 3)');
});

test('assertion errors are translated while keeping the diff', () => {
  const strict = translateErrorDetailed(capture(() => assert.strictEqual(1, 2)), 'es');
  assert.equal(strict.id, 'JS_ASSERT_STRICT_EQUAL');
  assert.equal(strict.code, 'ERR_ASSERTION');
  assert.equal(strict.category, 'runtime');
  assert.equal(strict.mode, 'replace');
  assert.equal(strict.translated, true);
  assert.deepEqual(strict.params, {});
  assert.equal(strict.message, 'Se esperaban valores estrictamente iguales:\n\n1 !== 2\n');

  const falsy = translateErrorDetailed(capture(() => assert.ok(false)), 'es');
  assert.equal(falsy.id, 'JS_ASSERT_FALSY');
  assert.equal(falsy.code, 'ERR_ASSERTION');
  assert.ok(falsy.message.startsWith('La expresión se evaluó como un valor falso:'));
  assert.ok(falsy.message.includes('assert.ok(false)'));

  const deep = translateErrorDetailed(
    capture(() => assert.deepStrictEqual({ a: 1 }, { a: 2 })),
    'ru',
  );
  assert.equal(deep.id, 'JS_ASSERT_DEEP_EQUAL');
  assert.ok(deep.message.startsWith('Ожидались строго равные значения на всех уровнях вложенности:'));
  assert.ok(deep.message.includes('+ actual - expected'));

  const unknown = translateErrorDetailed(
    Object.assign(new Error('Missing expected exception.'), { code: 'ERR_ASSERTION' }),
    'es',
  );
  assert.equal(unknown.translated, false);
  assert.equal(unknown.id, null);
  assert.equal(unknown.code, 'ERR_ASSERTION');
  assert.equal(unknown.message, 'Missing expected exception.');
});

test('CommonJS MODULE_NOT_FOUND keeps the require stack in originalMessage', () => {
  const error = capture(() => require('./definitely-missing-module-nei'));
  const detailed = translateErrorDetailed(error, 'es');
  assert.equal(detailed.id, 'MODULE_NOT_FOUND');
  assert.equal(detailed.code, 'MODULE_NOT_FOUND');
  assert.equal(detailed.category, 'module');
  assert.equal(detailed.mode, 'full');
  assert.equal(detailed.translated, true);
  assert.deepEqual(detailed.params, { module: './definitely-missing-module-nei' });
  assert.equal(detailed.message, "No se encuentra el módulo './definitely-missing-module-nei'");
  assert.ok(detailed.originalMessage.includes('Require stack:'));
  assert.ok(detailed.originalMessage.includes('Cannot find module'));

  assert.equal(
    translateMessageDetailed("Cannot find module 'fs-extra'", 'fr').message,
    "Impossible de trouver le module 'fs-extra'",
  );
});
