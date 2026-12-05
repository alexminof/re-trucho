import './styles.css';
import type { Card } from './core/cards';
import { applyAction, createMatch, type Action, type EnvidoKind, type MatchState } from './core/game';
import { aiAct } from './ai/ai';
import { renderApp, rulesHtml } from './ui/render';
import { renderLobby, renderMenu, type LobbyState } from './ui/screens';
import { OnlineSession, onlineServerUrl, onlineSupported } from './net/client';

type Mode = 'menu' | 'local' | 'online';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');

let mode: Mode = 'menu';
let state: MatchState = createMatch();
let rulesOpen = false;
let gameId = 0;

// --- Estado online ---
let online: OnlineSession | null = null;
let onlineView: MatchState | null = null;
let onlineStarted = false;
let onlineNote: string | null = null;
let lobby: LobbyState = { status: '' };

function draw(): void {
  if (mode === 'menu') {
    app!.innerHTML = renderMenu(onlineSupported()) + (rulesOpen ? rulesHtml() : '');
    return;
  }
  if (mode === 'online') {
    if (!onlineStarted || !onlineView) {
      app!.innerHTML = renderLobby(lobby) + (rulesOpen ? rulesHtml() : '');
      return;
    }
    app!.innerHTML = renderApp(onlineView, { rulesOpen }) + noteHtml();
    return;
  }
  app!.innerHTML = renderApp(state, { rulesOpen });
}

function noteHtml(): string {
  if (!onlineNote) return '';
  return `<div class="online-note" role="status">${onlineNote}</div>`;
}

// ---------------------------------------------------------------------------
// Modo local (vs El León)
// ---------------------------------------------------------------------------

function later(fn: () => void, delay: number, id: number): void {
  window.setTimeout(() => {
    if (id === gameId) fn();
  }, delay);
}

function tick(): void {
  if (state.phase === 'matchOver') {
    draw();
    return;
  }

  if (state.phase === 'handOver') {
    draw();
    const id = gameId;
    later(
      () => {
        if (state.phase !== 'handOver') return;
        state = applyAction(state, { type: 'nextHand' });
        draw();
        tick();
      },
      1900,
      id,
    );
    return;
  }

  const action = aiAct(state);
  if (!action) {
    draw();
    return;
  }

  state = applyAction(state, action);
  draw();
  later(tick, 800, gameId);
}

function act(action: Action): void {
  state = applyAction(state, action);
  draw();
  later(tick, 360, gameId);
}

function newGame(): void {
  gameId += 1;
  state = createMatch();
  rulesOpen = false;
  draw();
  tick();
}

// ---------------------------------------------------------------------------
// Enrutado de acciones de juego (local u online)
// ---------------------------------------------------------------------------

function dispatchAction(action: Action): void {
  if (mode === 'online') {
    online?.sendAction(action);
    return;
  }
  if (mode === 'local') act(action);
}

function handleGameAct(name: string, el: HTMLElement): void {
  switch (name) {
    case 'envido':
      dispatchAction({ type: 'callEnvido', kind: (el.dataset.kind ?? 'envido') as EnvidoKind });
      break;
    case 'truco':
      dispatchAction({ type: 'callTruco' });
      break;
    case 'fold':
      dispatchAction({ type: 'fold' });
      break;
    case 'respondEnvido':
      dispatchAction({ type: 'respondEnvido', accept: el.dataset.accept === '1' });
      break;
    case 'respondTruco':
      dispatchAction({ type: 'respondTruco', accept: el.dataset.accept === '1' });
      break;
    case 'new':
      if (mode === 'online') online?.rematch();
      else if (mode === 'local') newGame();
      break;
  }
}

// ---------------------------------------------------------------------------
// Modo online
// ---------------------------------------------------------------------------

function enterMenu(): void {
  online?.close();
  online = null;
  onlineStarted = false;
  onlineView = null;
  onlineNote = null;
  rulesOpen = false;
  mode = 'menu';
  draw();
}

function enterOnline(): void {
  if (!onlineSupported()) return;
  mode = 'online';
  rulesOpen = false;
  onlineStarted = false;
  onlineView = null;
  onlineNote = null;
  lobby = { status: 'Conectando…' };
  draw();

  online = new OnlineSession({
    onStatus(message) {
      lobby = {
        ...lobby,
        status: message,
        error: null,
        code: online?.roomCode ?? null,
        seat: online?.seat ?? null,
      };
      if (mode === 'online' && !onlineStarted) draw();
    },
    onStart() {
      onlineStarted = true;
      onlineNote = null;
      draw();
    },
    onView(view) {
      onlineView = view;
      if (mode === 'online') draw();
    },
    onOpponentLeft() {
      onlineNote = 'Tu rival se desconectó. Esperando que vuelva…';
      if (mode === 'online') draw();
    },
    onOpponentBack() {
      onlineNote = 'Tu rival volvió.';
      if (mode === 'online') draw();
      window.setTimeout(() => {
        if (onlineNote === 'Tu rival volvió.') {
          onlineNote = null;
          if (mode === 'online') draw();
        }
      }, 2500);
    },
    onError(message) {
      lobby = { ...lobby, status: 'No se pudo conectar.', error: message };
      if (mode === 'online') draw();
    },
  });
  online.connect();
  window.setTimeout(() => {
    if (mode === 'online' && lobby.status === 'Conectando…') {
      lobby = {
        status: 'No se pudo conectar con el servidor.',
        error: `Verificá que el servidor online esté desplegado (${onlineServerUrl()}).`,
      };
      draw();
    }
  }, 6000);
}

// ---------------------------------------------------------------------------
// Click handling
// ---------------------------------------------------------------------------

app.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const el = target.closest<HTMLElement>('[data-act], [data-card]');
  if (!el) return;

  const actName = el.dataset.act;
  if (actName) {
    switch (actName) {
      case 'rules':
        rulesOpen = true;
        draw();
        return;
      case 'closeRules':
        rulesOpen = false;
        draw();
        return;
      case 'modeLocal':
        mode = 'local';
        rulesOpen = false;
        newGame();
        return;
      case 'modeOnline':
        enterOnline();
        return;
      case 'toMenu':
        enterMenu();
        return;
      case 'createRoom':
        online?.create();
        return;
      case 'joinRoom': {
        const input = document.querySelector<HTMLInputElement>('#room-code');
        online?.join(input?.value ?? '');
        return;
      }
      default:
        handleGameAct(actName, el);
        return;
    }
  }

  const raw = el.dataset.card;
  if (raw) {
    const [rank, suit] = raw.split('|');
    dispatchAction({
      type: 'playCard',
      card: { rank: Number(rank) as Card['rank'], suit: suit as Card['suit'] },
    });
  }
});

draw();

// Register the service worker for the hosted build (GitHub Pages / Render) so
// the game keeps working offline on Android and iOS. Skipped for file://.
function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* offline support is optional; the game still runs without it */
    });
  });
}

registerServiceWorker();
