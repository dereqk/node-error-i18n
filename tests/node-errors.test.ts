import assert from 'node:assert/strict';
import { test } from 'node:test';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { Writable } from 'node:stream';
import { translateErrorDetailed } from '../src/index.ts';

function capture(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('Expected the function to throw');
}

async function captureAsync(fn: () => Promise<unknown>): Promise<unknown> {
  try {
    await fn();
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject');
}

test('filesystem errors from real fs calls', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'node-error-i18n-'));
  try {
    const missing = path.join(dir, 'missing.txt');
    const enoent = translateErrorDetailed(capture(() => fs.readFileSync(missing)), 'es');
    assert.equal(enoent.id, 'ENOENT');
    assert.equal(enoent.code, 'ENOENT');
    assert.equal(enoent.category, 'filesystem');
    assert.equal(enoent.mode, 'replace');
    assert.equal(enoent.locale, 'es');
    assert.equal(enoent.translated, true);
    assert.equal(enoent.message, `ENOENT: no existe el archivo o el directorio, open '${missing}'`);
    assert.ok(enoent.originalMessage.startsWith('ENOENT: no such file or directory, open '));

    const file = path.join(dir, 'file.txt');
    fs.writeFileSync(file, 'hola');
    const eexist = translateErrorDetailed(capture(() => fs.mkdirSync(dir)), 'fr');
    assert.equal(eexist.id, 'EEXIST');
    assert.equal(eexist.message, `EEXIST: le fichier existe déjà, mkdir '${dir}'`);

    const nested = path.join(file, 'child');
    const enotdir = translateErrorDetailed(capture(() => fs.readFileSync(nested)), 'pt-BR');
    assert.equal(enotdir.id, 'ENOTDIR');
    assert.equal(enotdir.message, `ENOTDIR: não é um diretório, open '${nested}'`);

    const enotempty = translateErrorDetailed(capture(() => fs.rmdirSync(dir)), 'zh');
    assert.equal(enotempty.id, 'ENOTEMPTY');
    assert.equal(enotempty.message, `ENOTEMPTY: 目录非空, rmdir '${dir}'`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('validation errors from real Node calls', () => {
  const invalidArg = translateErrorDetailed(capture(() => path.join(123 as any)), 'es');
  assert.equal(invalidArg.id, 'ERR_INVALID_ARG_TYPE');
  assert.equal(invalidArg.code, 'ERR_INVALID_ARG_TYPE');
  assert.equal(invalidArg.category, 'validation');
  assert.equal(invalidArg.mode, 'full');
  assert.equal(invalidArg.translated, true);
  assert.deepEqual(invalidArg.params, {
    name: 'path',
    expected: 'string',
    received: 'type number (123)',
  });
  assert.equal(invalidArg.message, 'El argumento "path" debe ser de tipo string. Se recibió type number (123)');

  const outOfRange = translateErrorDetailed(capture(() => Buffer.alloc(-1)), 'es');
  assert.equal(outOfRange.id, 'ERR_OUT_OF_RANGE');
  assert.equal(outOfRange.params.name, 'size');
  assert.ok(outOfRange.message.startsWith('El valor de "size" está fuera de rango. Debe ser '));
  assert.ok(outOfRange.message.endsWith('Se recibió -1'));

  const encoding = translateErrorDetailed(capture(() => Buffer.from('x', 'nope-enc' as any)), 'es');
  assert.equal(encoding.id, 'ERR_UNKNOWN_ENCODING');
  assert.equal(encoding.message, 'Codificación desconocida: nope-enc');

  const badPort = translateErrorDetailed(
    capture(() => {
      const server = net.createServer();
      server.listen(-1);
    }),
    'es',
  );
  assert.equal(badPort.id, 'ERR_SOCKET_BAD_PORT');
  assert.equal(badPort.category, 'validation');
  assert.equal(badPort.message, 'options.port debe ser >= 0 y < 65536. Se recibió type number (-1).');

  const invalidUrl = translateErrorDetailed(capture(() => new URL('not a url')), 'es');
  assert.equal(invalidUrl.id, 'ERR_INVALID_URL');
  assert.deepEqual(invalidUrl.params, {});
  assert.equal(invalidUrl.message, 'URL no válida');

  const malformed = translateErrorDetailed(capture(() => decodeURIComponent('%')), 'es');
  assert.equal(malformed.id, 'ERR_INVALID_URI');
  assert.equal(malformed.code, 'ERR_INVALID_URI');
  assert.equal(malformed.message, 'URI malformada');

  const decoder = translateErrorDetailed(capture(() => new TextDecoder('bad')), 'es');
  assert.equal(decoder.id, 'ERR_ENCODING_NOT_SUPPORTED');
  assert.equal(decoder.message, 'La codificación "bad" no es compatible');

  const signal = translateErrorDetailed(capture(() => process.kill(process.pid, 'SIGFOO')), 'es');
  assert.equal(signal.id, 'ERR_UNKNOWN_SIGNAL');
  assert.equal(signal.message, 'Señal desconocida: SIGFOO');
});

test('crypto errors from real calls', () => {
  const invalidDigest = translateErrorDetailed(capture(() => crypto.createHmac('nope', 'key')), 'es');
  assert.equal(invalidDigest.id, 'ERR_CRYPTO_INVALID_DIGEST');
  assert.equal(invalidDigest.code, 'ERR_CRYPTO_INVALID_DIGEST');
  assert.equal(invalidDigest.category, 'crypto');
  assert.deepEqual(invalidDigest.params, { algorithm: 'nope' });
  assert.equal(invalidDigest.message, 'Digest no válido: nope');

  const digestMethod = translateErrorDetailed(capture(() => crypto.createHash('nope')), 'es');
  assert.equal(digestMethod.id, 'CRYPTO_DIGEST_METHOD_NOT_SUPPORTED');
  assert.equal(digestMethod.code, null);
  assert.equal(digestMethod.category, 'crypto');
  assert.deepEqual(digestMethod.params, {});
  assert.equal(digestMethod.message, 'Método de digest no soportado');

  const hash = crypto.createHash('sha256');
  hash.update('x');
  hash.digest();
  const finalized = translateErrorDetailed(capture(() => hash.digest()), 'es');
  assert.equal(finalized.id, 'ERR_CRYPTO_HASH_FINALIZED');
  assert.equal(finalized.message, 'Ya se llamó a digest');

  const timing = translateErrorDetailed(
    capture(() => crypto.timingSafeEqual(Buffer.from('a'), Buffer.from('ab'))),
    'es',
  );
  assert.equal(timing.id, 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH');
  assert.equal(timing.category, 'crypto');
  assert.equal(timing.message, 'Los buffers de entrada deben tener la misma longitud en bytes');
});

test('stream write after end error', async () => {
  const error = await new Promise<unknown>((resolve) => {
    const writable = new Writable({
      write(_chunk, _encoding, callback) {
        callback();
      },
    });
    writable.once('error', (streamError) => resolve(streamError));
    writable.end();
    writable.write('late');
  });
  const detailed = translateErrorDetailed(error, 'es');
  assert.equal(detailed.id, 'ERR_STREAM_WRITE_AFTER_END');
  assert.equal(detailed.code, 'ERR_STREAM_WRITE_AFTER_END');
  assert.equal(detailed.category, 'stream');
  assert.equal(detailed.message, 'escritura después del final');
});

test('network errors from real sockets', async () => {
  const refused = await new Promise<unknown>((resolve) => {
    const socket = net.connect({ port: 1, host: '127.0.0.1' });
    socket.once('error', (error) => {
      socket.destroy();
      resolve(error);
    });
  });
  const refusedDetails = translateErrorDetailed(refused, 'es');
  assert.equal(refusedDetails.id, 'ECONNREFUSED');
  assert.equal(refusedDetails.code, 'ECONNREFUSED');
  assert.equal(refusedDetails.category, 'network');
  assert.equal(refusedDetails.mode, 'replace');
  assert.match(refusedDetails.message, /^conexión rechazada \(ECONNREFUSED\) 127\.0\.0\.1:1$/);

  const first = net.createServer();
  await new Promise<void>((resolve) => first.listen(0, '127.0.0.1', resolve));
  const address = first.address();
  assert.ok(address !== null && typeof address === 'object');
  const port = address.port;
  try {
    const inUse = await new Promise<unknown>((resolve) => {
      const second = net.createServer();
      second.once('error', (error) => {
        second.close();
        resolve(error);
      });
      second.listen(port, '127.0.0.1', () => {
        second.close();
        resolve(new Error('the second server unexpectedly listened'));
      });
    });
    const inUseDetails = translateErrorDetailed(inUse, 'zh');
    assert.equal(inUseDetails.id, 'EADDRINUSE');
    assert.equal(inUseDetails.code, 'EADDRINUSE');
    assert.equal(inUseDetails.translated, true);
    assert.equal(inUseDetails.message, `listen EADDRINUSE: 地址已被占用 127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => first.close(() => resolve()));
  }
});

test('fetch failure and ESM loader errors from real calls', async () => {
  const fetchError = await captureAsync(() => fetch('http://127.0.0.1:1'));
  const fetchDetails = translateErrorDetailed(fetchError, 'fr');
  assert.equal(fetchDetails.id, 'JS_FETCH_FAILED');
  assert.equal(fetchDetails.category, 'runtime');
  assert.equal(fetchDetails.message, 'la requête fetch a échoué');

  const missing = await captureAsync(() => import('./definitely-missing-module-nei.mjs'));
  const missingDetails = translateErrorDetailed(missing, 'es');
  assert.equal(missingDetails.id, 'ERR_MODULE_NOT_FOUND');
  assert.equal(missingDetails.code, 'ERR_MODULE_NOT_FOUND');
  assert.equal(missingDetails.category, 'module');
  assert.equal(missingDetails.mode, 'full');
  assert.equal(missingDetails.translated, true);
  assert.match(missingDetails.params.module ?? '', /definitely-missing-module-nei\.mjs$/);
  assert.match(missingDetails.params.parent ?? '', /node-errors\.test\.ts$/);
  assert.ok(missingDetails.message.startsWith("No se encuentra el paquete o módulo '"));
  assert.ok(missingDetails.message.includes('importado desde'));

  const builtin = await captureAsync(() => import('node:definitely-not-a-builtin-nei'));
  const builtinDetails = translateErrorDetailed(builtin, 'es');
  assert.equal(builtinDetails.id, 'ERR_UNKNOWN_BUILTIN_MODULE');
  assert.equal(builtinDetails.message, 'No existe el módulo integrado: node:definitely-not-a-builtin-nei');
});

test('HTTP errors (simulated messages with real codes)', () => {
  const cases: readonly [string, string, string, string][] = [
    [
      'ERR_HTTP_HEADERS_SENT',
      'Cannot set headers after they are sent to the client',
      'es',
      'No se pueden modificar los encabezados después de enviarlos al cliente',
    ],
    [
      'ERR_HTTP_INVALID_STATUS_CODE',
      'Invalid status code: 99',
      'fr',
      'Code de statut invalide : 99',
    ],
    [
      'ERR_HTTP_INVALID_HEADER_VALUE',
      'Invalid value "bad" for header "x-test"',
      'pt-BR',
      'Valor inválido "bad" para o cabeçalho "x-test"',
    ],
    [
      'ERR_HTTP_CONTENT_LENGTH_MISMATCH',
      "Response body's content-length of 5 byte(s) does not match the content-length of 10 byte(s) set in header",
      'zh',
      '响应体的 content-length 为 5 字节，与响应头中设置的 content-length 10 字节不匹配',
    ],
  ];
  for (const [code, original, locale, message] of cases) {
    const error = Object.assign(new Error(original), { code });
    const detailed = translateErrorDetailed(error, locale);
    assert.equal(detailed.id, code);
    assert.equal(detailed.category, 'http');
    assert.equal(detailed.translated, true);
    assert.equal(detailed.message, message);
  }
});
