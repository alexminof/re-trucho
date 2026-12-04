import type { Card } from './cards';

// Relative truco strength. Higher wins. Cards of the same category are EQUAL
// (a tie is a "parda"), so several cards share one value.
//
// 100  1 de espadas (ancho de espadas)
//  99  1 de bastos  (ancho de bastos)
//  98  7 de espadas (siete bravo)
//  97  7 de oros    (siete de oro)
//  96  los 3
//  95  los 2
//  94  1 de oros / 1 de copas (anchos falsos)
//  93  los 12 (reyes)
//  92  los 11 (caballos)
//  91  los 10 (sotas)
//  90  7 de copas / 7 de bastos (sietes falsos)
//  89  los 6
//  88  los 5
//  87  los 4
export function trucoStrength(card: Card): number {
  const { suit, rank } = card;

  if (rank === 1) {
    if (suit === 'espadas') return 100;
    if (suit === 'bastos') return 99;
    return 94;
  }

  if (rank === 7) {
    if (suit === 'espadas') return 98;
    if (suit === 'oros') return 97;
    return 90;
  }

  switch (rank) {
    case 3:
      return 96;
    case 2:
      return 95;
    case 12:
      return 93;
    case 11:
      return 92;
    case 10:
      return 91;
    case 6:
      return 89;
    case 5:
      return 88;
    case 4:
      return 87;
  }
}
