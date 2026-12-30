import type { ErrorDefinition, ErrorSeed } from '../types.ts';
import { cryptoErrors } from './crypto.ts';
import { filesystemErrors } from './filesystem.ts';
import { httpErrors } from './http.ts';
import { moduleErrors } from './modules.ts';
import { networkErrors } from './network.ts';
import { processErrors } from './process.ts';
import { runtimeErrors } from './runtime.ts';
import { streamErrors } from './streams.ts';
import { systemErrors } from './system.ts';
import { validationErrors } from './validation.ts';

const seeds: readonly ErrorSeed[] = [
  ...systemErrors,
  ...runtimeErrors,
  ...moduleErrors,
  ...validationErrors,
  ...httpErrors,
  ...streamErrors,
  ...networkErrors,
  ...processErrors,
  ...cryptoErrors,
  ...filesystemErrors,
];

function buildCatalog(entries: readonly ErrorSeed[]): readonly ErrorDefinition[] {
  const ids = new Set<string>();
  const codes = new Set<string>();
  const result: ErrorDefinition[] = [];

  for (const seed of entries) {
    const id = seed.id ?? seed.code;
    if (!id) throw new Error('Every catalog entry needs an id or a code');
    if (ids.has(id)) throw new Error(`Duplicate catalog id: ${id}`);
    ids.add(id);

    if (seed.code !== undefined) {
      if (codes.has(seed.code)) throw new Error(`Duplicate error code: ${seed.code}`);
      codes.add(seed.code);
    }

    result.push(Object.freeze({ ...seed, id }));
  }

  return Object.freeze(result);
}

/** Full catalog of supported errors (English templates + metadata). */
export const catalog: readonly ErrorDefinition[] = buildCatalog(seeds);
