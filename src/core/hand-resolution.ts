export type Player = 'A' | 'B';

export type RoundOutcome = Player | 'parda';

// Resolve the winner of a hand from its round outcomes.
//
// A player wins as soon as they take two rounds. Otherwise:
// - round one parda  -> the round two winner takes the hand;
// - round two parda  -> the round one winner takes the hand;
// - one win each plus a parda, or all parda -> the mano wins.
export function resolveHand(rounds: RoundOutcome[], mano: Player): Player {
  const wins: Record<Player, number> = { A: 0, B: 0 };
  for (const round of rounds) {
    if (round !== 'parda') wins[round]++;
  }

  if (wins.A >= 2) return 'A';
  if (wins.B >= 2) return 'B';

  if (rounds.length >= 2 && rounds[0] === 'parda' && rounds[1] !== 'parda') {
    return rounds[1];
  }
  if (rounds.length >= 2 && rounds[1] === 'parda' && rounds[0] !== 'parda') {
    return rounds[0];
  }

  return mano;
}
