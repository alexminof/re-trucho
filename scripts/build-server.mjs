import { build } from 'esbuild';

// Empaqueta el servidor autoritativo (motor + perspectiva + ws) a un único
// archivo ESM que corre con `node server/dist/index.js`.
await build({
  entryPoints: ['server/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: 'server/dist/index.js',
  external: ['ws', 'bufferutil', 'utf-8-validate'],
  logLevel: 'info',
});

console.log('Listo: server/dist/index.js');
