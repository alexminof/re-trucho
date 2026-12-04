import { describe, expect, it } from 'vitest';
import type { Card } from './cards';
import { trucoStrength } from './truco-strength';

const card = (rank: Card['rank'], suit: Card['suit']): Card => ({ rank, suit });

describe('truco strength', () => {
  // Ordered from strongest to weakest, matching classic truco hierarchy.
  const order = [
    card(1, 'espadas'),
    card(1, 'bastos'),
    card(7, 'espadas'),
    card(7, 'oros'),
    card(3, 'copas'),
    card(2, 'espadas'),
    card(1, 'oros'),
    card(12, 'bastos'),
    card(11, 'oros'),
    card(10, 'copas'),
    card(7, 'bastos'),
    card(6, 'espadas'),
    card(5, 'oros'),
    card(4, 'copas'),
  ];

  it('is strictly descending in the classic order', () => {
    for (let i = 1; i < order.length; i++) {
      expect(trucoStrength(order[i - 1])).toBeGreaterThan(trucoStrength(order[i]));
    }
  });

  it('treats every 3 as equal', () => {
    const values = new Set<number>(SUITS.map((suit) => trucoStrength(card(3, suit))));
    expect(values.size).toBe(1);
  });

  it('treats the false ancho (1 de oros) as equal to the 1 de copas', () => {
    expect(trucoStrength(card(1, 'oros'))).toBe(trucoStrength(card(1, 'copas')));
  });

  it('ranks the false sevens together, just above a 6', () => {
    expect(trucoStrength(card(7, 'copas'))).toBe(trucoStrength(card(7, 'bastos')));
    expect(trucoStrength(card(7, 'copas'))).toBeGreaterThan(trucoStrength(card(6, 'oros')));
    expect(trucoStrength(card(7, 'copas'))).toBeLessThan(trucoStrength(card(10, 'oros')));
  });
});

const SUITS: Card['suit'][] = ['espadas', 'bastos', 'oros', 'copas'];
