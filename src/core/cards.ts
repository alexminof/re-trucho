// Spanish 40-card deck. Ranks are 1-7 plus 10 (sota), 11 (caballo), 12 (rey).
// There are no 8s or 9s.

export type Suit = 'espadas' | 'bastos' | 'oros' | 'copas';

export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;

export interface Card {
  suit: Suit;
  rank: Rank;
}

export const SUITS: Suit[] = ['espadas', 'bastos', 'oros', 'copas'];

export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return deck;
}

export function cardId(card: Card): string {
  return `${card.rank}-${card.suit}`;
}
