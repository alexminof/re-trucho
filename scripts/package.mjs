import { copyFileSync } from 'node:fs';

// After `vite build` produces a single self-contained dist/index.html, copy it
// next to the repo root with a friendly name so it can be double-clicked.
copyFileSync('dist/index.html', 'Truco Argentino.html');
console.log('Listo: "Truco Argentino.html" (doble clic para jugar)');
