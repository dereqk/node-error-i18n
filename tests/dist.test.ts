import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esmEntry = path.join(root, 'dist', 'esm', 'index.js');
const cjsEntry = path.join(root, 'dist', 'cjs', 'index.js');
const cliEntry = path.join(root, 'dist', 'esm', 'cli.js');
const skip = !(existsSync(esmEntry) && existsSync(cjsEntry) && existsSync(cliEntry));

test('built ESM and CJS bundles expose the same API', { skip: skip && 'run "npm run build" first' }, async () => {
  const esm = await import(pathToFileURL(esmEntry).href);
  const require = createRequire(import.meta.url);
  const cjs = require(cjsEntry);
  const error = Object.assign(new Error("ENOENT: no such file or directory, open '/x'"), {
    code: 'ENOENT',
  });

  for (const api of [esm, cjs]) {
    assert.equal(api.translateError(error, 'es'), "ENOENT: no existe el archivo o el directorio, open '/x'");
    assert.equal(api.catalog.length, esm.catalog.length);
    assert.equal(typeof api.createTranslator, 'function');
    assert.equal(typeof api.translateMessageDetailed, 'function');
    assert.equal(api.VERSION, esm.VERSION);
  }
  assert.equal(cjs.translateError(error, 'fr'), "ENOENT: aucun fichier ou dossier de ce type, open '/x'");
  assert.equal(
    cjs.translateMessage("Cannot find module 'express'", 'zh'),
    "找不到模块 'express'",
  );
});

test('package self-reference resolves through the exports map', { skip: skip && 'run "npm run build" first' }, async () => {
  const esm = await import('node-error-i18n');
  const require = createRequire(import.meta.url);
  const cjs = require('node-error-i18n');
  const error = Object.assign(new Error('fetch failed'), {});
  assert.equal(esm.translateError(error, 'es'), 'la solicitud fetch falló');
  assert.equal(cjs.translateError(error, 'es'), 'la solicitud fetch falló');
});

test('built CLI runs', { skip: skip && 'run "npm run build" first' }, () => {
  const result = spawnSync(process.execPath, [cliEntry, 'ENOENT', '-l', 'es'], {
    encoding: 'utf8',
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'ENOENT: no existe el archivo o el directorio\n');
});

test('declaration files reference .js, not .ts', { skip: skip && 'run "npm run build" first' }, () => {
  const rootDir = path.join(root, 'dist');
  const stack = [rootDir];
  let checked = 0;
  while (stack.length > 0) {
    const dir = stack.pop();
    assert.ok(dir !== undefined);
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (statSync(full).isDirectory()) {
        stack.push(full);
      } else if (entry.endsWith('.d.ts')) {
        const source = readFileSync(full, 'utf8');
        assert.equal(/from\s+['"]\.\.?\/[^'"]*\.ts['"]/.test(source), false, `stale .ts import in ${full}`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 10, `expected declaration files, checked ${checked}`);
});
