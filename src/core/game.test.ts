import { describe, expect, it } from 'vitest';
import type { Card } from './cards';
import { applyAction, faltaEnvidoValue, type MatchState } from './game';
import type { Player } from './hand-resolution';

const c = (rank: Card['rank'], suit: Card['suit']): Card => ({ rank, suit });

function fixedState(a: Card[], b: Card[], mano: Player = 'A'): MatchState {
  return {
    scores: { A: 0, B: 0 },
    target: 30,
    mano,
    handNumber: 1,
    phase: 'playing',
    winner: null,
    messages: [],
    hand: {
      hands: { A: [...a], B: [...b] },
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
    },
  };
}

describe('falta envido value', () => {
  it('is what the leader still needs', () => {
    expect(faltaEnvidoValue({ A: 22, B: 11 }, 30)).toBe(8);
    expect(faltaEnvidoValue({ A: 11, B: 22 }, 30)).toBe(8);
  });
});

describe('truco', () => {
  it('gives the caller one point when the opponent says no quiero', () => {
    let s = fixedState([c(1, 'espadas'), c(4, 'oros'), c(5, 'copas')], [c(2, 'espadas'), c(6, 'oros'), c(7, 'copas')]);
    s = applyAction(s, { type: 'callTruco' });
    expect(s.hand.pending?.kind).toBe('truco');
    s = applyAction(s, { type: 'respondTruco', accept: false });
    expect(s.scores.A).toBe(1);
    expect(s.phase).toBe('handOver');
  });

  it('raises the hand value when accepted and played out', () => {
    let s = fixedState(
      [c(1, 'espadas'), c(1, 'bastos'), c(7, 'espadas')],
      [c(4, 'oros'), c(5, 'copas'), c(6, 'bastos')],
    );
    s = applyAction(s, { type: 'callTruco' });
    s = applyAction(s, { type: 'respondTruco', accept: true });
    s = applyAction(s, { type: 'playCard', card: c(1, 'espadas') });
    s = applyAction(s, { type: 'playCard', card: c(4, 'oros') });
    s = applyAction(s, { type: 'playCard', card: c(1, 'bastos') });
    s = applyAction(s, { type: 'playCard', card: c(5, 'copas') });

    expect(s.scores.A).toBe(2);
    expect(s.phase).toBe('handOver');
  });
});

describe('envido', () => {
  it('scores the amount for the higher tanto when accepted', () => {
    const a = [c(7, 'oros'), c(6, 'oros'), c(5, 'oros')]; // 33
    const b = [c(3, 'espadas'), c(2, 'espadas'), c(12, 'copas')]; // 25
    let s = fixedState(a, b);
    s = applyAction(s, { type: 'callEnvido', kind: 'envido' });
    s = applyAction(s, { type: 'respondEnvido', accept: true });
    expect(s.scores.A).toBe(2);
    expect(s.phase).toBe('playing');
  });

  it('gives the mano the amount on a tie', () => {
    const a = [c(3, 'espadas'), c(4, 'espadas'), c(12, 'oros')]; // 27
    const b = [c(5, 'oros'), c(2, 'oros'), c(11, 'copas')]; // 27
    let s = fixedState(a, b, 'A');
    s = applyAction(s, { type: 'callEnvido', kind: 'envido' });
    s = applyAction(s, { type: 'respondEnvido', accept: true });
    expect(s.scores.A).toBe(2);
  });

  it('gives the caller one point when the opponent says no quiero', () => {
    let s = fixedState(
      [c(1, 'espadas'), c(2, 'espadas'), c(3, 'espadas')],
      [c(4, 'oros'), c(5, 'oros'), c(6, 'oros')],
    );
    s = applyAction(s, { type: 'callEnvido', kind: 'realEnvido' });
    s = applyAction(s, { type: 'respondEnvido', accept: false });
    expect(s.scores.A).toBe(1);
  });
});

describe('turn rules', () => {
  it('ignores a card played out of turn', () => {
    let s = fixedState([c(1, 'espadas'), c(4, 'oros'), c(5, 'copas')], [c(2, 'espadas'), c(6, 'oros'), c(7, 'copas')]);
    s = applyAction(s, { type: 'playCard', card: c(1, 'espadas') }); // A plays, now B's turn
    const after = applyAction(s, { type: 'playCard', card: c(4, 'oros') }); // A tries again
    expect(after).toEqual(s);
  });
});
