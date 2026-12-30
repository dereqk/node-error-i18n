import { chmodSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));

// Mark the CommonJS build folder as CommonJS (the root package.json says "type": "module").
writeFileSync(
  path.join(dist, 'cjs', 'package.json'),
  `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`,
);

// `rewriteRelativeImportExtensions` rewrites `./x.ts` to `./x.js` in the emitted JavaScript,
// but declaration files still reference `./x.ts`. Rewrite relative specifiers in `.d.ts`
// files so TypeScript consumers can resolve them.
const SPECIFIER_RE = /((?:from|import)\s*\(?\s*['"])(\.\.?\/[^'"]*)\.ts(['"])/g;

function rewriteDeclarations(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      rewriteDeclarations(full);
    } else if (entry.endsWith('.d.ts')) {
      const source = readFileSync(full, 'utf8');
      const updated = source.replace(SPECIFIER_RE, '$1$2.js$3');
      if (updated !== source) writeFileSync(full, updated);
    }
  }
}

rewriteDeclarations(dist);

// Make the CLI entry point executable.
try {
  chmodSync(path.join(dist, 'esm', 'cli.js'), 0o755);
} catch {
  // chmod is not supported on some platforms (e.g. Windows); npm handles bin shims there.
}
