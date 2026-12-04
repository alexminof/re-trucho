import type { Card } from '../core/cards';
import type { MatchState } from '../core/game';
import { envidoLabel, faltaEnvidoValue, handPointsForLevel, trucoLabel } from '../core/game';
import { envidoTanto } from '../core/envido';

export interface ViewOptions {
  rulesOpen: boolean;
}

const SUIT_SYMBOL: Record<Card['suit'], string> = {
  espadas: '♠',
  bastos: '♣',
  oros: '♦',
  copas: '♥',
};

const SUIT_COLOR: Record<Card['suit'], string> = {
  espadas: 'dark',
  bastos: 'dark',
  oros: 'gold',
  copas: 'red',
};

function rankLabel(rank: Card['rank']): string {
  if (rank === 10) return 'S';
  if (rank === 11) return 'C';
  if (rank === 12) return 'R';
  return String(rank);
}

function cardFace(card: Card, extra = '', clickable = false): string {
  const data = clickable ? ` data-card="${card.rank}|${card.suit}"` : '';
  const cls = `card ${SUIT_COLOR[card.suit]} ${extra}${clickable ? ' clickable' : ''}`;
  return `<div class="${cls}"${data}>
    <span class="c-rank">${rankLabel(card.rank)}</span>
    <span class="c-suit">${SUIT_SYMBOL[card.suit]}</span>
  </div>`;
}

function cardBack(extra = ''): string {
  return `<div class="card back ${extra}"></div>`;
}

const GHOST = '<div class="card ghost"></div>';

export function renderApp(state: MatchState, opts: ViewOptions): string {
  const h = state.hand;
  const humanTurn = state.phase === 'playing' && !h.pending && h.turn === 'A';

  const rivalCards = h.hands.B.map(() => cardBack('small')).join('');
  const myCards = h.hands.A.map((card) => cardFace(card, 'small', humanTurn)).join('');

  const trickA = h.roundCards.A ?? h.lastTrick.A;
  const trickB = h.roundCards.B ?? h.lastTrick.B;
  const rivalPlayed = trickB ? cardFace(trickB, 'played') : GHOST;
  const myPlayed = trickA ? cardFace(trickA, 'played') : GHOST;

  const aWon = state.phase === 'matchOver' && state.winner === 'A';
  const bWon = state.phase === 'matchOver' && state.winner === 'B';

  return `
  <div class="app">
    <header class="topbar">
      <div class="score${aWon ? ' win' : ''}"><span class="who">Vos</span><span class="pts">${state.scores.A}</span></div>
      <div class="brand">Truco <span>Argentino</span></div>
      <div class="score right${bWon ? ' win' : ''}"><span class="pts">${state.scores.B}</span><span class="who">Máquina</span></div>
    </header>

    <div class="meta">Mano ${state.handNumber} · a ${state.target} puntos · ${
      h.mano === 'A' ? 'sos mano' : 'la máquina es mano'
    }</div>

    <main class="table">
      <section class="row rival">
        <div class="tag">La máquina</div>
        <div class="hand">${rivalCards}</div>
      </section>

      <section class="trick">
        <div class="trick-card">${rivalPlayed}</div>
        <div class="vs">baza</div>
        <div class="trick-card">${myPlayed}</div>
      </section>

      <section class="row mine">
        <div class="hand">${myCards}</div>
        <div class="tag">Vos</div>
      </section>
    </main>

    <section class="actions">${actionsHtml(state)}</section>

    <section class="log">
      ${state.messages
        .slice(-4)
        .map((m) => `<div class="log-line">${m}</div>`)
        .join('')}
    </section>

    <footer class="footer">
      <button class="btn link" data-act="rules">📖 Reglamento</button>
      <button class="btn link" data-act="new">↻ Nueva partida</button>
    </footer>

    ${opts.rulesOpen ? rulesHtml() : ''}
  </div>`;
}

function actionsHtml(state: MatchState): string {
  if (state.phase === 'matchOver') {
    const won = state.winner === 'A';
    return `<div class="banner ${won ? 'ok' : 'lose'}">${
      won ? '¡Ganaste la partida! 🎉' : 'La máquina ganó la partida.'
    }</div>
      <div class="btn-row center"><button class="btn primary" data-act="new">Jugar de nuevo</button></div>`;
  }

  if (state.phase === 'handOver') {
    return '<div class="banner">Mano terminada. Repartiendo…</div>';
  }

  const h = state.hand;

  if (h.pending) {
    if (h.pending.awaiting !== 'A') {
      return '<div class="banner thinking">La máquina está pensando…</div>';
    }
    const p = h.pending;
    if (p.kind === 'envido') {
      return `<div class="banner">Te cantaron <b>${envidoLabel(p.kindCalled)}</b> (${p.amount} ${
        p.amount === 1 ? 'punto' : 'puntos'
      }).</div>
        <div class="btn-row center">
          <button class="btn primary" data-act="respondEnvido" data-accept="1">Quiero</button>
          <button class="btn" data-act="respondEnvido" data-accept="0">No quiero</button>
        </div>`;
    }
    return `<div class="banner">Te cantaron <b>${trucoLabel(p.level)}</b> (${handPointsForLevel(
      p.level,
    )} puntos).</div>
      <div class="btn-row center">
        <button class="btn primary" data-act="respondTruco" data-accept="1">Quiero</button>
        <button class="btn" data-act="respondTruco" data-accept="0">No quiero</button>
      </div>`;
  }

  if (h.turn !== 'A') {
    return '<div class="banner thinking">La máquina está pensando…</div>';
  }

  const tanto = envidoTanto(h.hands.A);
  const buttons: string[] = [];

  if (h.envidoOpen && !h.envidoDone) {
    const falta = faltaEnvidoValue(state.scores, state.target);
    buttons.push('<button class="btn envido" data-act="envido" data-kind="envido">Envido</button>');
    buttons.push('<button class="btn envido" data-act="envido" data-kind="realEnvido">Real Envido</button>');
    buttons.push(
      `<button class="btn envido" data-act="envido" data-kind="faltaEnvido">Falta Envido (${falta})</button>`,
    );
  }

  if (h.trucoLevel < 3) {
    const level = (h.trucoLevel + 1) as 1 | 2 | 3;
    buttons.push(`<button class="btn truco" data-act="truco">${trucoLabel(level)}</button>`);
  }
  buttons.push('<button class="btn quiet" data-act="fold">Me voy al mazo</button>');

  return `<div class="banner hint">Es tu turno · tu envido: <b>${tanto}</b></div>
    <div class="btn-row">${buttons.join('')}</div>`;
}

function rulesHtml(): string {
  return `
  <div class="modal" role="dialog" aria-modal="true">
    <div class="modal-card">
      <button class="modal-close" data-act="closeRules" aria-label="Cerrar">✕</button>
      <h2>Reglamento del Truco</h2>

      <h3>La baraja</h3>
      <p>Se juega con la baraja española de <b>40 cartas</b>: cuatro palos (espadas ♠, bastos ♣, oros ♦, copas ♥) y los números 1 al 7 más las figuras 10 (sota), 11 (caballo) y 12 (rey). No hay 8 ni 9.</p>

      <h3>Valor de las cartas (de mayor a menor)</h3>
      <ol class="rank-list">
        <li>1 de espadas — <i>ancho de espadas</i></li>
        <li>1 de bastos — <i>ancho de bastos</i></li>
        <li>7 de espadas — <i>siete bravo</i></li>
        <li>7 de oros — <i>siete de oro</i></li>
        <li>Los 3</li>
        <li>Los 2</li>
        <li>1 de oros y 1 de copas — <i>anchos falsos</i></li>
        <li>Los 12 (reyes)</li>
        <li>Los 11 (caballos)</li>
        <li>Los 10 (sotas)</li>
        <li>7 de copas y 7 de bastos — <i>sietes falsos</i></li>
        <li>Los 6</li>
        <li>Los 5</li>
        <li>Los 4</li>
      </ol>
      <p class="note">Dos cartas del mismo valor empatan (parda).</p>

      <h3>El envido</h3>
      <p>El envido se canta <b>antes de tirar la primera carta</b>. Se cuentan las dos mejores cartas <b>del mismo palo</b>: se suman sus valores y se les agrega 20. Si no tenés dos del mismo palo, vale tu carta más alta.</p>
      <p>Los números 1 al 7 valen su número; las figuras (10, 11 y 12) valen <b>0</b>. Ejemplo: 7 y 6 de oros = 7 + 6 + 20 = <b>33</b>.</p>
      <p>Si empatan, gana el mano.</p>

      <h3>Cómo se juega una mano</h3>
      <ul>
        <li>Se reparten <b>3 cartas</b> a cada uno.</li>
        <li>Se juegan hasta <b>3 bazas</b>. Gana la mano quien gane 2.</li>
        <li>La primera baza la abre el <b>mano</b>; después abre el que ganó la baza anterior.</li>
        <li>Si la primera es parda, gana la segunda. Si la segunda es parda, gana la primera. Si hay una parda y uno gana cada una, gana el mano.</li>
      </ul>

      <h3>Los cantos</h3>
      <ul>
        <li><b>Envido</b>: 2 puntos. El rival puede decir <i>quiero</i> o <i>no quiero</i>.</li>
        <li><b>Real Envido</b>: 3 puntos.</li>
        <li><b>Falta Envido</b>: vale lo que le falta al que va ganando para llegar a 30.</li>
        <li><b>Truco</b>: la mano pasa a valer 2 puntos.</li>
        <li><b>Retruco</b>: pasa a valer 3.</li>
        <li><b>Vale cuatro</b>: pasa a valer 4.</li>
        <li>Si no te quieren, el que cantó se lleva el valor anterior (1, 2 o 3).</li>
      </ul>

      <h3>Puntaje</h3>
      <p>La partida es <b>a 30 puntos</b>. También podés <i>irte al mazo</i>: te retirás y el rival se lleva los puntos de la mano.</p>
    </div>
  </div>`;
}
