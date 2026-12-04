import type { Card } from '../core/cards';
import type { MatchState, Pending } from '../core/game';
import type { Player } from '../core/hand-resolution';

// Construye lo que un jugador puede ver del estado real:
// - Lados intercambiados si mira desde el asiento B, para que el jugador local
//   siempre sea el "A" que espera el render.
// - La mano rival se reemplaza por placeholders: el render solo usa la cantidad
//   de cartas para dibujar los dorsos, nunca sus valores.
// - Los mensajes se traducen a la perspectiva de quien mira.
export function toPerspective(state: MatchState, localSeat: Player): MatchState {
  const base = localSeat === 'B' ? swapSides(state) : state;
  const view: MatchState = {
    ...base,
    hand: { ...base.hand, hands: { ...base.hand.hands } },
    messages: localizeMessages(state.messages, localSeat),
  };
  view.hand.hands.B = placeholderCards(base.hand.hands.B.length);
  return view;
}

function other(player: Player): Player {
  return player === 'A' ? 'B' : 'A';
}

function placeholderCards(n: number): Card[] {
  return Array.from({ length: n }, () => ({ suit: 'oros', rank: 1 }) as Card);
}

function swapPending(p: Pending): Pending {
  if (p.kind === 'envido') {
    return { ...p, awaiting: other(p.awaiting), lastCaller: other(p.lastCaller) };
  }
  return { ...p, awaiting: other(p.awaiting), lastCaller: other(p.lastCaller) };
}

// Intercambia los asientos A y B en todo el estado, sin tocar los mensajes.
export function swapSides(state: MatchState): MatchState {
  const h = state.hand;
  return {
    ...state,
    scores: { A: state.scores.B, B: state.scores.A },
    mano: other(state.mano),
    winner: state.winner ? other(state.winner) : null,
    hand: {
      ...h,
      hands: { A: h.hands.B, B: h.hands.A },
      mano: other(h.mano),
      turn: other(h.turn),
      lead: other(h.lead),
      rounds: h.rounds.map((r) => (r === 'parda' ? 'parda' : other(r))),
      roundCards: { A: h.roundCards.B, B: h.roundCards.A },
      lastTrick: { A: h.lastTrick.B, B: h.lastTrick.A },
      pending: h.pending ? swapPending(h.pending) : null,
    },
  };
}

// Traduce la lista de mensajes (generados desde la perspectiva de A) para que se
// lean bien cuando el jugador local es el asiento B.
export function localizeMessages(messages: string[], localSeat: Player): string[] {
  if (localSeat === 'A') return messages.slice();
  return messages.map(toSeatB);
}

function toSeatB(m: string): string {
  if (m === '¡Arranca la partida!' || m === 'Parda.') return m;

  let r: RegExpExecArray | null;

  if ((r = /^Mano (\d+)\. Tenés la mano\.$/.exec(m))) return `Mano ${r[1]}. El León es mano.`;
  if ((r = /^Mano (\d+)\. El León es mano\.$/.exec(m))) return `Mano ${r[1]}. Tenés la mano.`;

  if ((r = /^Ganás (.+)\.$/.exec(m))) return `El León gana ${r[1]}.`;
  if ((r = /^El León gana (.+)\.$/.exec(m))) return `Ganás ${r[1]}.`;

  if ((r = /^Jugás (.+)\.$/.exec(m))) return `El León juega ${r[1]}.`;
  if ((r = /^El León juega (.+)\.$/.exec(m))) return `Jugás ${r[1]}.`;

  if (m === '¡Quiero!') return 'El León dice quiero.';
  if (m === 'El León dice quiero.') return '¡Quiero!';
  if (m === '¡No quiero!') return 'El León dice no quiero.';
  if (m === 'El León dice no quiero.') return '¡No quiero!';

  if (m === 'Te vas al mazo.') return 'El León se va al mazo.';
  if (m === 'El León se va al mazo.') return 'Te vas al mazo.';

  if (m === '¡Ganaste la partida!') return 'El León ganó la partida.';
  if (m === 'El León ganó la partida.') return '¡Ganaste la partida!';

  // "... para vos." / "... para El León." en cualquier oración.
  if ((r = /^(.* para )vos(\.)$/.exec(m))) return `${r[1]}El León${r[2]}`;
  if ((r = /^(.* para )El León(\.)$/.exec(m))) return `${r[1]}vos${r[2]}`;

  // Canto del rival -> globo en primera persona.
  if ((r = /^El León canta (.+)\.$/.exec(m))) {
    const c = r[1];
    return `¡${c.charAt(0).toUpperCase()}${c.slice(1)}!`;
  }
  // Canto propio (¡Envido!, ¡Truco!, ...) -> globo del rival.
  if ((r = /^¡(.+)!$/.exec(m))) {
    const c = r[1];
    return `El León canta ${c.charAt(0).toLowerCase()}${c.slice(1)}.`;
  }

  return m;
}
