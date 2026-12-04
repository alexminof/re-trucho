import './styles.css';
import type { Card } from './core/cards';
import { applyAction, createMatch, type Action, type EnvidoKind, type MatchState } from './core/game';
import { aiAct } from './ai/ai';
import { renderApp } from './ui/render';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');

let state: MatchState = createMatch();
let rulesOpen = false;
let gameId = 0;

function draw(): void {
  app!.innerHTML = renderApp(state, { rulesOpen });
}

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

function handleAct(name: string, el: HTMLElement): void {
  switch (name) {
    case 'rules':
      rulesOpen = true;
      draw();
      break;
    case 'closeRules':
      rulesOpen = false;
      draw();
      break;
    case 'new':
      newGame();
      break;
    case 'envido':
      act({ type: 'callEnvido', kind: (el.dataset.kind ?? 'envido') as EnvidoKind });
      break;
    case 'truco':
      act({ type: 'callTruco' });
      break;
    case 'fold':
      act({ type: 'fold' });
      break;
    case 'respondEnvido':
      act({ type: 'respondEnvido', accept: el.dataset.accept === '1' });
      break;
    case 'respondTruco':
      act({ type: 'respondTruco', accept: el.dataset.accept === '1' });
      break;
  }
}

app.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const el = target.closest<HTMLElement>('[data-act], [data-card]');
  if (!el) return;

  if (el.dataset.act) {
    handleAct(el.dataset.act, el);
    return;
  }

  const raw = el.dataset.card;
  if (raw) {
    const [rank, suit] = raw.split('|');
    act({
      type: 'playCard',
      card: { rank: Number(rank) as Card['rank'], suit: suit as Card['suit'] },
    });
  }
});

draw();
tick();
