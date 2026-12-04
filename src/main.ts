import { createDeck } from './core/cards';

const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  app.innerHTML = `
    <main style="font-family: system-ui, sans-serif; background:#0f2b1c; color:#f3ecd8; min-height:100vh; margin:0; padding:2rem;">
      <h1 style="margin-top:0;">Truco Argentino</h1>
      <p>Motor de reglas en construcción. Baraja cargada: <strong>${createDeck().length}</strong> cartas.</p>
    </main>
  `;
}
