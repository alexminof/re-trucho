import type { Card, Suit } from '../core/cards';
import type { MatchState } from '../core/game';
import { envidoLabel, faltaEnvidoValue, handPointsForLevel, trucoLabel } from '../core/game';
import { envidoTanto } from '../core/envido';
import { cardBackSvg, sharedDefs, solSvg } from './cardart';
import { cardImage } from './cardimages';
import { cafeSvg, fileteado, mateSvg, matchScoreSvg, playerAvatar, rivalAvatar } from './art';

export interface ViewOptions {
  rulesOpen: boolean;
}

const RIVAL_NAME = 'El León';

// ---------------------------------------------------------------------------
// Estado visual entre renders (para animar solo lo que cambió)
// ---------------------------------------------------------------------------

const seen = {
  played: { A: '', B: '' },
  bubble: { A: '', B: '' },
  hand: -1,
};

function cardKey(card: Card | null): string {
  return card ? `${card.rank}-${card.suit}` : '';
}

// ---------------------------------------------------------------------------
// Cartas
// ---------------------------------------------------------------------------

function cardFace(card: Card, extra = '', clickable = false, order = -1): string {
  const data = clickable ? ` data-card="${card.rank}|${card.suit}"` : '';
  const cls = `card ${extra}${clickable ? ' clickable' : ''}`;
  const label = clickable ? ` role="button" aria-label="Jugar ${card.rank} de ${card.suit}"` : '';
  const style = order >= 0 ? ` style="--i:${order}"` : '';
  return `<div class="${cls}"${data}${label}${style}><img class="card-img" src="${cardImage(card)}" alt="${card.rank} de ${card.suit}" draggable="false"></div>`;
}

function cardBack(extra = '', order = -1): string {
  const style = order >= 0 ? ` style="--i:${order}"` : '';
  return `<div class="card back ${extra}"${style}>${cardBackSvg()}</div>`;
}

const GHOST = '<div class="card ghost"></div>';

// ---------------------------------------------------------------------------
// Globos de diálogo: lo que canta cada uno
// ---------------------------------------------------------------------------

function prettyCanto(raw: string): string {
  const t = raw.trim().replace(/[¡!.]/g, '').toLowerCase();
  switch (t) {
    case 'envido':
      return '¡Envido!';
    case 'real envido':
      return '¡Real Envido!';
    case 'falta envido':
      return '¡Falta Envido!';
    case 'truco':
      return '¡Truco!';
    case 'retruco':
      return '¡Quiero retruco!';
    case 'vale cuatro':
      return '¡Quiero vale cuatro!';
    case 'quiero':
      return '¡Quiero!';
    case 'no quiero':
      return '¡No quiero!';
    default:
      return `¡${t.charAt(0).toUpperCase()}${t.slice(1)}!`;
  }
}

function bubbleFor(messages: string[], who: 'A' | 'B'): string | null {
  const recent = messages.slice(-2).reverse();
  for (const m of recent) {
    if (who === 'B') {
      const canta = /^El León (?:canta|dice) (.+)\.$/.exec(m);
      if (canta) return prettyCanto(canta[1]);
      if (m === 'El León se va al mazo.') return '¡Me voy al mazo!';
    } else {
      if (m === 'Te vas al mazo.') return '¡Al mazo!';
      const mine = /^¡(.+)!$/.exec(m);
      if (mine && !/partida/i.test(m)) return prettyCanto(mine[1]);
    }
  }
  return null;
}

function bubbleHtml(text: string | null, who: 'A' | 'B'): string {
  if (!text) {
    seen.bubble[who] = '';
    return '';
  }
  const fresh = seen.bubble[who] !== text;
  seen.bubble[who] = text;
  return `<div class="bubble ${who === 'A' ? 'mine' : 'rival'}${fresh ? ' pop' : ''}" role="status">${text}</div>`;
}

// ---------------------------------------------------------------------------
// Piezas de la mesa
// ---------------------------------------------------------------------------

function avatarHtml(who: 'A' | 'B', speaking: boolean, isMano: boolean, active: boolean): string {
  const art = who === 'A' ? playerAvatar(speaking) : rivalAvatar(speaking);
  const name = who === 'A' ? 'Vos' : RIVAL_NAME;
  return `<div class="avatar${active ? ' active' : ''}">
    <div class="avatar-ring">${art}</div>
    <div class="nameplate">${name}${isMano ? '<span class="mano-tag">mano</span>' : ''}</div>
  </div>`;
}

function scoreCard(who: 'A' | 'B', points: number, won: boolean): string {
  const name = who === 'A' ? 'Vos' : RIVAL_NAME;
  return `<div class="score-card${won ? ' win' : ''}">
    <div class="sc-head"><span class="sc-name">${name}</span><span class="sc-pts">${points}</span></div>
    ${matchScoreSvg(points)}
  </div>`;
}

export function renderApp(state: MatchState, opts: ViewOptions): string {
  const h = state.hand;
  const humanTurn = state.phase === 'playing' && !h.pending && h.turn === 'A';
  const rivalTurn = state.phase === 'playing' && ((h.pending && h.pending.awaiting === 'B') || (!h.pending && h.turn === 'B'));

  const newDeal = seen.hand !== state.handNumber;
  seen.hand = state.handNumber;
  const dealCls = newDeal ? ' deal' : '';

  const rivalCards = h.hands.B.map((_, i) => cardBack(`hand-card${dealCls}`, i)).join('');
  const myCards = h.hands.A.map((card, i) => cardFace(card, `hand-card${dealCls}`, humanTurn, i)).join('');

  const trickA = h.roundCards.A ?? h.lastTrick.A;
  const trickB = h.roundCards.B ?? h.lastTrick.B;
  const freshA = cardKey(trickA) !== seen.played.A;
  const freshB = cardKey(trickB) !== seen.played.B;
  seen.played.A = cardKey(trickA);
  seen.played.B = cardKey(trickB);
  const rivalPlayed = trickB ? cardFace(trickB, `played from-top${freshB ? ' fresh' : ''}`) : GHOST;
  const myPlayed = trickA ? cardFace(trickA, `played from-bottom${freshA ? ' fresh' : ''}`) : GHOST;

  const aWon = state.phase === 'matchOver' && state.winner === 'A';
  const bWon = state.phase === 'matchOver' && state.winner === 'B';

  const bubbleA = bubbleFor(state.messages, 'A');
  const bubbleB = bubbleFor(state.messages, 'B');
  const myBubble = bubbleHtml(bubbleA, 'A');
  const rivalBubble = bubbleHtml(bubbleB, 'B');

  return `
  <div class="app">
    ${sharedDefs()}
    <header class="topbar">
      <div class="logo">
        <span class="logo-sol">${solSvg(52)}</span>
        <span class="logo-text">
          <span class="l-truco">Truco</span>
          <span class="l-arg">Argentino</span>
        </span>
      </div>
      <div class="meta">
        <span>Mano ${state.handNumber}</span>
        <i></i>
        <span>a ${state.target} puntos</span>
      </div>
    </header>
    <div class="fil-row">${fileteado('fileteado')}</div>

    <div class="stage">
      <aside class="scoreboard" aria-label="Tanteador">
        ${scoreCard('A', state.scores.A, aWon)}
        ${scoreCard('B', state.scores.B, bWon)}
      </aside>

      <main class="mesa">
        <div class="felt">
          <section class="seat rival">
            ${avatarHtml('B', !!bubbleB, h.mano === 'B', !!rivalTurn)}
            <div class="bubble-zone">${rivalBubble}</div>
            <div class="hand">${rivalCards}</div>
          </section>

          <section class="trick">
            <div class="deco left">${mateSvg()}</div>
            <div class="trick-card">${rivalPlayed}</div>
            <div class="vs"><span>baza</span></div>
            <div class="trick-card">${myPlayed}</div>
            <div class="deco right">${cafeSvg()}</div>
          </section>

          <section class="seat mine">
            <div class="hand">${myCards}</div>
            <div class="bubble-zone">${myBubble}</div>
            ${avatarHtml('A', !!bubbleA, h.mano === 'A', humanTurn)}
          </section>
        </div>
      </main>
    </div>

    <section class="actions">${actionsHtml(state)}</section>

    <section class="pizarra" aria-label="Lo que pasó">
      <div class="pizarra-title">La pizarra</div>
      ${state.messages
        .slice(-4)
        .map((m, i, arr) => `<div class="log-line${i === arr.length - 1 ? ' latest' : ''}">${m}</div>`)
        .join('')}
    </section>

    <footer class="footer">
      <button class="btn link" data-act="rules">Reglamento</button>
      <button class="btn link" data-act="new">Nueva partida</button>
    </footer>
    <div class="baldosas" aria-hidden="true"></div>

    ${opts.rulesOpen ? rulesHtml() : ''}
  </div>`;
}

// ---------------------------------------------------------------------------
// Acciones
// ---------------------------------------------------------------------------

function actionsHtml(state: MatchState): string {
  if (state.phase === 'matchOver') {
    const won = state.winner === 'A';
    return `<div class="banner ${won ? 'ok' : 'lose'}">${
      won ? '¡Ganaste la partida! ¡Pagan los fideos!' : `${RIVAL_NAME} se llevó la partida. ¡Pedile la revancha!`
    }</div>
      <div class="btn-row center"><button class="btn primary" data-act="new">Jugar de nuevo</button></div>`;
  }

  if (state.phase === 'handOver') {
    return '<div class="banner">Mano terminada. Repartiendo…</div>';
  }

  const h = state.hand;

  if (h.pending) {
    if (h.pending.awaiting !== 'A') {
      return `<div class="banner thinking">${RIVAL_NAME} está pensando…</div>`;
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
    return `<div class="banner thinking">${RIVAL_NAME} está pensando…</div>`;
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

// ---------------------------------------------------------------------------
// Reglamento
// ---------------------------------------------------------------------------

const SUIT_ORDER: Suit[] = ['oros', 'espadas', 'copas', 'bastos'];

function allSuits(rank: Card['rank']): Card[] {
  return SUIT_ORDER.map((suit) => ({ suit, rank }));
}

const TIERS: Array<{ name: string; cards: Card[] }> = [
  { name: 'Ancho de espadas', cards: [{ suit: 'espadas', rank: 1 }] },
  { name: 'Ancho de bastos', cards: [{ suit: 'bastos', rank: 1 }] },
  { name: 'Siete de espadas', cards: [{ suit: 'espadas', rank: 7 }] },
  { name: 'Siete de oros', cards: [{ suit: 'oros', rank: 7 }] },
  { name: 'Los tres', cards: allSuits(3) },
  { name: 'Los dos', cards: allSuits(2) },
  {
    name: 'Anchos falsos',
    cards: [
      { suit: 'copas', rank: 1 },
      { suit: 'oros', rank: 1 },
    ],
  },
  { name: 'Los doce', cards: allSuits(12) },
  { name: 'Los once', cards: allSuits(11) },
  { name: 'Los diez', cards: allSuits(10) },
  {
    name: 'Sietes falsos',
    cards: [
      { suit: 'copas', rank: 7 },
      { suit: 'bastos', rank: 7 },
    ],
  },
  { name: 'Los seis', cards: allSuits(6) },
  { name: 'Los cinco', cards: allSuits(5) },
  { name: 'Los cuatro', cards: allSuits(4) },
];

function tiersHtml(): string {
  return `<div class="tiers">${TIERS.map(
    (t, i) => `
      <div class="tier">
        <div class="tier-head"><span class="tier-n">${i + 1}</span><span class="tier-name">${t.name}</span></div>
        <div class="tier-cards">${t.cards.map((c) => `<span class="mini-card"><img class="mini-card-img" src="${cardImage(c)}" alt="${c.rank} de ${c.suit}" draggable="false"></span>`).join('')}</div>
      </div>`,
  ).join('')}</div>`;
}

export function rulesHtml(): string {
  return `
  <div class="modal" role="dialog" aria-modal="true">
    <div class="modal-card">
      <button class="modal-close" data-act="closeRules" aria-label="Cerrar">✕</button>
      <h2>Reglamento del Truco</h2>
      <div class="fil-row small">${fileteado('fileteado')}</div>

      <h3>La baraja</h3>
      <p>Se juega con la baraja española de <b>40 cartas</b>: cuatro palos (oros, copas, espadas y bastos) y los números 1 al 7 más las figuras 10 (sota), 11 (caballo) y 12 (rey). No hay 8 ni 9.</p>

      <h3>Valor de las cartas (de mayor a menor)</h3>
      ${tiersHtml()}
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
      <p>La partida es <b>a 30 puntos</b>, que se llevan con fósforos como en el bodegón: cada cuadrado completo son 5 puntos, las primeras 15 son las <i>malas</i> y las otras 15 las <i>buenas</i>. También podés <i>irte al mazo</i>: te retirás y el rival se lleva los puntos de la mano.</p>
    </div>
  </div>`;
}
