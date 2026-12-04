export type Player = 'A' | 'B';

export type RoundOutcome = Player | 'parda';

// Resolve the winner of a hand from its round outcomes.
//
// A player wins as soon as they take two rounds. Otherwise:
// - round one parda  -> the round two winner takes the hand;
// - round two parda  -> the round one winner takes the hand;
// - one win each plus a parda, or all parda -> the mano wins.
export function resolveHand(rounds: RoundOutcome[], mano: Player): Player {
  const winner = handDecided(rounds, mano);
  if (winner) return winner;
  return mano;
}

// Same rules as resolveHand, but returns null while the hand can still be
// decided by playing on (for example a 1-1 split after two rounds).
export function handDecided(rounds: RoundOutcome[], mano: Player): Player | null {
  const wins: Record<Player, number> = { A: 0, B: 0 };
  for (const round of rounds) {
    if (round !== 'parda') wins[round]++;
  }

  if (wins.A >= 2) return 'A';
  if (wins.B >= 2) return 'B';

  if (rounds.length < 2) return null;

  if (rounds.length === 2) {
    if (rounds[0] === 'parda') return rounds[1] === 'parda' ? mano : rounds[1];
    if (rounds[1] === 'parda') return rounds[0];
    return null; // 1-1, a third round decides
  }

  if (wins.A > wins.B) return 'A';
  if (wins.B > wins.A) return 'B';
  return mano;
}
