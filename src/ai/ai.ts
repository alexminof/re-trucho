import type { Action, EnvidoKind, MatchState } from '../core/game';
import { envidoTanto } from '../core/envido';
import { trucoStrength } from '../core/truco-strength';
import type { Card } from '../core/cards';
import type { Player } from '../core/hand-resolution';

function other(player: Player): Player {
  return player === 'A' ? 'B' : 'A';
}

// Choose the machine's next action, or null when it is not the machine's move.
export function aiAct(state: MatchState, player: Player = 'B'): Action | null {
  if (state.phase === 'handOver') return { type: 'nextHand' };
  if (state.phase !== 'playing') return null;

  const hand = state.hand;

  if (hand.pending) {
    if (hand.pending.awaiting !== player) return null;
    if (hand.pending.kind === 'envido') {
      return { type: 'respondEnvido', accept: aiAcceptEnvido(state, player) };
    }
    return { type: 'respondTruco', accept: aiAcceptTruco(state, player) };
  }

  if (hand.turn !== player) return null;

  const tanto = envidoTanto(hand.hands[player]);

  if (hand.envidoOpen && !hand.envidoDone) {
    const kind = pickEnvido(state, tanto);
    if (kind) return { type: 'callEnvido', kind };
  }

  if (hand.trucoLevel < 3 && shouldCallTruco(state, player)) {
    return { type: 'callTruco' };
  }

  return { type: 'playCard', card: chooseCard(state, player) };
}

function pickEnvido(state: MatchState, tanto: number): EnvidoKind | null {
  const leading = state.scores.B >= state.scores.A;
  if (tanto >= 33 && leading && Math.random() < 0.35) return 'faltaEnvido';
  if (tanto >= 31) return Math.random() < 0.5 ? 'realEnvido' : 'envido';
  if (tanto >= 27) return 'envido';
  if (tanto >= 22 && Math.random() < 0.4) return 'envido';
  return null;
}

function aiAcceptEnvido(state: MatchState, player: Player): boolean {
  const tanto = envidoTanto(state.hand.hands[player]);
  const pending = state.hand.pending;
  const amount = pending && pending.kind === 'envido' ? pending.amount : 2;

  if (tanto >= 30) return true;
  if (tanto >= 27) return amount <= 4 || Math.random() < 0.85;
  if (tanto >= 24) return Math.random() < 0.6;
  if (tanto >= 20) return Math.random() < 0.35;
  return Math.random() < 0.12;
}

function aiAcceptTruco(state: MatchState, player: Player): boolean {
  const cards = state.hand.hands[player];
  const strengths = cards.map(trucoStrength).sort((a, b) => b - a);
  const top = strengths[0] ?? 0;
  const pending = state.hand.pending;
  const level = pending && pending.kind === 'truco' ? pending.level : 1;

  const base = top >= 99 ? 0.92 : top >= 95 ? 0.72 : top >= 91 ? 0.45 : 0.18;
  const penalty = level === 1 ? 0 : level === 2 ? 0.15 : 0.3;
  return Math.random() < Math.max(0.05, base - penalty);
}

function shouldCallTruco(state: MatchState, player: Player): boolean {
  const strengths = state.hand.hands[player].map(trucoStrength);
  const top = Math.max(...strengths);
  const level = state.hand.trucoLevel;

  if (top >= 99) return Math.random() < 0.35;
  if (top >= 96) return Math.random() < 0.3;
  if (top >= 91) return Math.random() < 0.15;
  if (level >= 1 && strengths.filter((s) => s >= 90).length >= 2) return Math.random() < 0.35;
  return false;
}

function chooseCard(state: MatchState, player: Player): Card {
  const hand = state.hand;
  const ascending = [...hand.hands[player]].sort((a, b) => trucoStrength(a) - trucoStrength(b));
  const opponentCard = hand.roundCards[other(player)];

  if (!opponentCard) {
    // Leading the round.
    if (hand.roundIndex >= 2) return ascending[ascending.length - 1];
    if (hand.roundIndex === 1) return ascending[Math.floor(ascending.length / 2)];
    return ascending[0];
  }

  // Responding: win with the cheapest card that beats the opponent's.
  const winners = ascending.filter((card) => trucoStrength(card) > trucoStrength(opponentCard));
  return winners.length > 0 ? winners[0] : ascending[0];
}
