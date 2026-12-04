import { describe, expect, it } from 'vitest';
import type { Card } from '../core/cards';
import type { MatchState } from '../core/game';
import { localizeMessages, swapSides, toPerspective } from './perspective';

const c = (rank: Card['rank'], suit: Card['suit']): Card => ({ rank, suit });

function stateWith(a: Card[], b: Card[], messages: string[] = []): MatchState {
  return {
    scores: { A: 5, B: 7 },
    target: 30,
    mano: 'A',
    handNumber: 1,
    phase: 'playing',
    winner: null,
    messages,
    hand: {
      hands: { A: [...a], B: [...b] },
      mano: 'A',
      turn: 'A',
      lead: 'A',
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

const handA = [c(1, 'espadas'), c(4, 'oros'), c(5, 'copas')];
const handB = [c(7, 'espadas'), c(6, 'oros'), c(3, 'bastos')];

describe('toPerspective', () => {
  it('keeps the local A hand and hides the opponent B cards', () => {
    const view = toPerspective(stateWith(handA, handB), 'A');
    expect(view.hand.hands.A).toEqual(handA);
    expect(view.hand.hands.B).toHaveLength(3);
    // Ninguna carta real del rival aparece en la vista.
    const json = JSON.stringify(view);
    expect(json).not.toContain('"rank":7,"suit":"espadas"');
    expect(json).not.toContain('"rank":6,"suit":"oros"');
    expect(json).not.toContain('"rank":3,"suit":"bastos"');
  });

  it('swaps sides for seat B so the local player is A', () => {
    const view = toPerspective(stateWith(handA, handB), 'B');
    // Mi mano (era B) ahora es la visible A.
    expect(view.hand.hands.A).toEqual(handB);
    // La mano rival (era A) queda oculta.
    expect(view.hand.hands.B).toHaveLength(3);
    expect(view.scores).toEqual({ A: 7, B: 5 });
    expect(view.hand.turn).toBe('B');
  });
});

describe('swapSides', () => {
  it('flips scores, mano and turn', () => {
    const s = swapSides(stateWith(handA, handB));
    expect(s.scores).toEqual({ A: 7, B: 5 });
    expect(s.hand.hands.A).toEqual(handB);
    expect(s.hand.hands.B).toEqual(handA);
    expect(s.hand.turn).toBe('B');
  });
});

describe('localizeMessages', () => {
  it('passes through for seat A', () => {
    expect(localizeMessages(['Jugás 1 de espadas.'], 'A')).toEqual(['Jugás 1 de espadas.']);
  });

  it('translates the common templates for seat B', () => {
    const cases: Array<[string, string]> = [
      ['Jugás 1 de espadas.', 'El León juega 1 de espadas.'],
      ['El León juega 1 de espadas.', 'Jugás 1 de espadas.'],
      ['Ganás la baza.', 'El León gana la baza.'],
      ['El León gana la baza.', 'Ganás la baza.'],
      ['¡Envido!', 'El León canta envido.'],
      ['El León canta envido.', '¡Envido!'],
      ['¡Quiero!', 'El León dice quiero.'],
      ['El León dice quiero.', '¡Quiero!'],
      ['¡No quiero!', 'El León dice no quiero.'],
      ['El León dice no quiero.', '¡No quiero!'],
      ['Te vas al mazo.', 'El León se va al mazo.'],
      ['El León se va al mazo.', 'Te vas al mazo.'],
      ['+2 para vos.', '+2 para El León.'],
      ['Envido 33 a 25: +2 para El León.', 'Envido 33 a 25: +2 para vos.'],
      ['¡Ganaste la partida!', 'El León ganó la partida.'],
      ['El León ganó la partida.', '¡Ganaste la partida!'],
      ['Mano 2. Tenés la mano.', 'Mano 2. El León es mano.'],
    ];
    for (const [input, expected] of cases) {
      expect(localizeMessages([input], 'B')).toEqual([expected]);
    }
  });
});
