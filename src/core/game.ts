import type { Card } from './cards';
import { createDeck } from './cards';
import { envidoTanto } from './envido';
import { trucoStrength } from './truco-strength';
import type { Player, RoundOutcome } from './hand-resolution';
import { handDecided } from './hand-resolution';

export type EnvidoKind = 'envido' | 'realEnvido' | 'faltaEnvido';

export const ENVIDO_VALUE: Record<Exclude<EnvidoKind, 'faltaEnvido'>, number> = {
  envido: 2,
  realEnvido: 3,
};

export function handPointsForLevel(level: number): number {
  return level + 1; // 0 -> 1, truco -> 2, retruco -> 3, vale cuatro -> 4
}

export function noQuieroPointsForLevel(level: number): number {
  return level; // no quiero to truco -> 1, retruco -> 2, vale cuatro -> 3
}

// Falta envido is worth what the leader still needs to reach the target.
export function faltaEnvidoValue(scores: Record<Player, number>, target: number): number {
  return Math.max(0, target - Math.max(scores.A, scores.B));
}

export type Pending =
  | { kind: 'envido'; awaiting: Player; amount: number; kindCalled: EnvidoKind; lastCaller: Player }
  | { kind: 'truco'; awaiting: Player; level: 1 | 2 | 3; lastCaller: Player };

export interface HandState {
  hands: Record<Player, Card[]>;
  mano: Player;
  turn: Player;
  lead: Player;
  roundIndex: number;
  rounds: RoundOutcome[];
  roundCards: Record<Player, Card | null>;
  lastTrick: Record<Player, Card | null>;
  envidoOpen: boolean;
  envidoDone: boolean;
  trucoLevel: 0 | 1 | 2 | 3;
  pending: Pending | null;
}

export interface MatchState {
  scores: Record<Player, number>;
  target: number;
  mano: Player;
  handNumber: number;
  phase: 'playing' | 'handOver' | 'matchOver';
  winner: Player | null;
  hand: HandState;
  messages: string[];
}

export type Action =
  | { type: 'playCard'; card: Card }
  | { type: 'callEnvido'; kind: EnvidoKind }
  | { type: 'respondEnvido'; accept: boolean }
  | { type: 'callTruco' }
  | { type: 'respondTruco'; accept: boolean }
  | { type: 'fold' }
  | { type: 'nextHand' };

const ENVIDO_LABEL: Record<EnvidoKind, string> = {
  envido: 'Envido',
  realEnvido: 'Real Envido',
  faltaEnvido: 'Falta Envido',
};

const TRUCO_LABEL = ['', 'Truco', 'Retruco', 'Vale cuatro'] as const;

export function envidoLabel(kind: EnvidoKind): string {
  return ENVIDO_LABEL[kind];
}

export function trucoLabel(level: 1 | 2 | 3): string {
  return TRUCO_LABEL[level];
}

function other(player: Player): Player {
  return player === 'A' ? 'B' : 'A';
}

function V(player: Player): string {
  return player === 'A' ? 'vos' : 'la máquina';
}

function msgGana(player: Player, what: string): string {
  return player === 'A' ? `Ganás ${what}.` : `La máquina gana ${what}.`;
}

function msgJuega(player: Player, card: Card): string {
  return player === 'A' ? `Jugás ${card.rank} de ${card.suit}.` : `La máquina juega ${card.rank} de ${card.suit}.`;
}

function msgCanta(player: Player, canto: string): string {
  return player === 'A' ? `¡${canto}!` : `La máquina canta ${canto.toLowerCase()}.`;
}

function msgQuiero(player: Player): string {
  return player === 'A' ? '¡Quiero!' : 'La máquina dice quiero.';
}

function msgNoQuiero(player: Player): string {
  return player === 'A' ? '¡No quiero!' : 'La máquina dice no quiero.';
}

function matchEndMsg(winner: Player): string {
  return winner === 'A' ? '¡Ganaste la partida!' : 'La máquina ganó la partida.';
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function dealNewHand(mano: Player): HandState {
  const deck = shuffle(createDeck());
  return {
    hands: { A: deck.slice(0, 3), B: deck.slice(3, 6) },
    mano,
    turn: mano,
    lead: mano,
    roundIndex: 0,
    rounds: [],
    roundCards: { A: null, B: null },
    lastTrick: { A: null, B: null },
    envidoOpen: true,
    envidoDone: false,
    trucoLevel: 0,
    pending: null,
  };
}

export function createMatch(target = 30, mano: Player = 'A'): MatchState {
  return {
    scores: { A: 0, B: 0 },
    target,
    mano,
    handNumber: 1,
    phase: 'playing',
    winner: null,
    hand: dealNewHand(mano),
    messages: ['¡Arranca la partida!'],
  };
}

function compareRound(a: Card, b: Card): RoundOutcome {
  const sa = trucoStrength(a);
  const sb = trucoStrength(b);
  if (sa > sb) return 'A';
  if (sb > sa) return 'B';
  return 'parda';
}

function pushMsg(state: MatchState, text: string): void {
  state.messages.push(text);
  if (state.messages.length > 60) state.messages.shift();
}

function checkMatchOver(state: MatchState): boolean {
  if (state.scores.A >= state.target) {
    state.phase = 'matchOver';
    state.winner = 'A';
    return true;
  }
  if (state.scores.B >= state.target) {
    state.phase = 'matchOver';
    state.winner = 'B';
    return true;
  }
  return false;
}

export function applyAction(state: MatchState, action: Action): MatchState {
  if (state.phase === 'matchOver') return state;
  const s: MatchState = structuredClone(state);

  switch (action.type) {
    case 'nextHand':
      return nextHand(s);
    case 'playCard':
      return playCard(s, action.card);
    case 'callEnvido':
      return callEnvido(s, action.kind);
    case 'respondEnvido':
      return respondEnvido(s, action.accept);
    case 'callTruco':
      return callTruco(s);
    case 'respondTruco':
      return respondTruco(s, action.accept);
    case 'fold':
      return fold(s);
  }
}

function nextHand(s: MatchState): MatchState {
  if (s.phase !== 'handOver') return s;
  const nextMano = other(s.mano);
  s.mano = nextMano;
  s.handNumber += 1;
  s.hand = dealNewHand(nextMano);
  s.phase = 'playing';
  pushMsg(s, `Mano ${s.handNumber}. ${nextMano === 'A' ? 'Tenés la mano.' : 'La máquina es mano.'}`);
  return s;
}

function playCard(s: MatchState, card: Card): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || h.pending) return s;

  const player = h.turn;
  const index = h.hands[player].findIndex((c) => c.suit === card.suit && c.rank === card.rank);
  if (index < 0) return s;

  h.hands[player].splice(index, 1);
  h.roundCards[player] = card;
  pushMsg(s, msgJuega(player, card));

  if (h.roundCards.A && h.roundCards.B) {
    resolveRound(s);
  } else {
    h.turn = other(player);
  }
  return s;
}

function resolveRound(s: MatchState): void {
  const h = s.hand;
  const outcome = compareRound(h.roundCards.A!, h.roundCards.B!);

  h.lastTrick = { A: h.roundCards.A, B: h.roundCards.B };
  h.rounds.push(outcome);
  h.envidoOpen = false;

  if (outcome === 'parda') pushMsg(s, 'Parda.');
  else pushMsg(s, msgGana(outcome, 'la baza'));

  const decided = handDecided(h.rounds, h.mano);
  if (decided) {
    finishHand(s, decided);
    return;
  }

  h.roundIndex += 1;
  h.roundCards = { A: null, B: null };
  h.lead = outcome === 'parda' ? h.mano : outcome;
  h.turn = h.lead;
}

function finishHand(s: MatchState, winner: Player): void {
  const points = handPointsForLevel(s.hand.trucoLevel);
  s.scores[winner] += points;
  pushMsg(s, msgGana(winner, `la mano (+${points})`));

  if (checkMatchOver(s)) {
    pushMsg(s, matchEndMsg(s.winner!));
  } else {
    s.phase = 'handOver';
  }
}

function callEnvido(s: MatchState, kind: EnvidoKind): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || h.pending || !h.envidoOpen || h.envidoDone) return s;

  const caller = h.turn;
  const amount = kind === 'faltaEnvido' ? faltaEnvidoValue(s.scores, s.target) : ENVIDO_VALUE[kind];

  h.pending = { kind: 'envido', awaiting: other(caller), amount, kindCalled: kind, lastCaller: caller };
  pushMsg(s, msgCanta(caller, ENVIDO_LABEL[kind]));
  return s;
}

function respondEnvido(s: MatchState, accept: boolean): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || !h.pending || h.pending.kind !== 'envido') return s;

  const pending = h.pending;
  h.pending = null;
  h.envidoDone = true;
  h.envidoOpen = false;

  if (accept) {
    pushMsg(s, msgQuiero(pending.awaiting));
    const tantoA = envidoTanto(h.hands.A);
    const tantoB = envidoTanto(h.hands.B);
    const winner: Player = tantoA > tantoB ? 'A' : tantoB > tantoA ? 'B' : h.mano;
    const high = Math.max(tantoA, tantoB);
    const low = Math.min(tantoA, tantoB);
    s.scores[winner] += pending.amount;
    pushMsg(s, `Envido ${high} a ${low}: +${pending.amount} para ${V(winner)}.`);
    if (checkMatchOver(s)) pushMsg(s, matchEndMsg(s.winner!));
  } else {
    pushMsg(s, msgNoQuiero(pending.awaiting));
    s.scores[pending.lastCaller] += 1;
    pushMsg(s, `No quiso: +1 para ${V(pending.lastCaller)}.`);
    if (checkMatchOver(s)) pushMsg(s, matchEndMsg(s.winner!));
  }

  return s;
}

function callTruco(s: MatchState): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || h.pending) return s;
  if (h.trucoLevel >= 3) return s;

  const caller = h.turn;
  const level = (h.trucoLevel + 1) as 1 | 2 | 3;
  h.pending = { kind: 'truco', awaiting: other(caller), level, lastCaller: caller };
  pushMsg(s, msgCanta(caller, TRUCO_LABEL[level]));
  return s;
}

function respondTruco(s: MatchState, accept: boolean): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || !h.pending || h.pending.kind !== 'truco') return s;

  const pending = h.pending;
  h.pending = null;

  if (accept) {
    pushMsg(s, msgQuiero(pending.awaiting));
    h.trucoLevel = pending.level;
    return s;
  }

  pushMsg(s, msgNoQuiero(pending.awaiting));
  const points = noQuieroPointsForLevel(pending.level);
  s.scores[pending.lastCaller] += points;
  pushMsg(s, `No quiso: +${points} para ${V(pending.lastCaller)}.`);

  if (checkMatchOver(s)) {
    pushMsg(s, matchEndMsg(s.winner!));
  } else {
    s.phase = 'handOver';
  }
  return s;
}

function fold(s: MatchState): MatchState {
  const h = s.hand;
  if (s.phase !== 'playing' || h.pending) return s;

  const folder = h.turn;
  const winner = other(folder);
  const points = handPointsForLevel(h.trucoLevel);
  s.scores[winner] += points;
  pushMsg(s, folder === 'A' ? 'Te vas al mazo.' : 'La máquina se va al mazo.');
  pushMsg(s, `+${points} para ${V(winner)}.`);

  if (checkMatchOver(s)) {
    pushMsg(s, matchEndMsg(s.winner!));
  } else {
    s.phase = 'handOver';
  }
  return s;
}
