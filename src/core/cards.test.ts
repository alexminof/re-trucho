import { describe, expect, it } from 'vitest';
import { createDeck, RANKS, SUITS } from './cards';

describe('Spanish deck', () => {
  it('has 40 cards', () => {
    expect(createDeck()).toHaveLength(40);
  });

  it('has 4 suits times 10 ranks', () => {
    expect(SUITS).toHaveLength(4);
    expect(RANKS).toHaveLength(10);
  });

  it('has no 8s or 9s', () => {
    const ranks = new Set<number>(createDeck().map((card) => card.rank));
    expect(ranks.has(8)).toBe(false);
    expect(ranks.has(9)).toBe(false);
  });

  it('has no duplicate cards', () => {
    const ids = createDeck().map((card) => `${card.rank}-${card.suit}`);
    expect(new Set(ids).size).toBe(40);
  });
});
