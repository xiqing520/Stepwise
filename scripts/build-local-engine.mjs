import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await build({
  entryPoints: [path.join(root, 'scripts/local-engine-entry.mjs')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  minify: true,
  write: true,
  outfile: path.join(root, 'public/js/local-engine.bundle.js'),
});
console.log('Built public/js/local-engine.bundle.js');
