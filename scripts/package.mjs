import { copyFileSync, mkdirSync } from 'node:fs';

// After `vite build` produces a single self-contained dist/index.html:
// - copy it next to the repo root with a friendly name so it can be double-clicked
// - copy it to docs/ so GitHub Pages and the online server serve the same build
copyFileSync('dist/index.html', 'Truco Argentino.html');
mkdirSync('docs', { recursive: true });
copyFileSync('dist/index.html', 'docs/index.html');
console.log('Listo: "Truco Argentino.html" y "docs/index.html"');
