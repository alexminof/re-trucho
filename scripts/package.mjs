import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';

// After `vite build` produces a single self-contained dist/index.html plus the
// PWA files from public/:
// - copy the HTML next to the repo root with a friendly name for double-click
// - sync the whole dist/ to docs/ so GitHub Pages serves the game, the manifest
//   and the service worker (offline + installable on Android/iOS)
copyFileSync('dist/index.html', 'Truco Argentino.html');
rmSync('docs', { recursive: true, force: true });
mkdirSync('docs', { recursive: true });
cpSync('dist', 'docs', { recursive: true });
console.log('Listo: "Truco Argentino.html" y docs/ (juego + PWA)');
