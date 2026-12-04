import type { Card } from './cards';

// Envido value of a single card: 1-7 face value, figures (10/11/12) are 0.
export function envidoValue(card: Card): number {
  if (card.rank >= 10) return 0;
  return card.rank;
}

// The "tanto" (envido score) of a hand. With three cards you keep the best
// same-suit pair: their face values + 20. With no same-suit pair you keep the
// highest single card value. Two figures of the same suit score 20 ("veinte
// pelado").
export function envidoTanto(hand: Card[]): number {
  let best = 0;

  for (let i = 0; i < hand.length; i++) {
    best = Math.max(best, envidoValue(hand[i]));
    for (let j = i + 1; j < hand.length; j++) {
      if (hand[i].suit === hand[j].suit) {
        best = Math.max(best, envidoValue(hand[i]) + envidoValue(hand[j]) + 20);
      }
    }
  }

  return best;
}
