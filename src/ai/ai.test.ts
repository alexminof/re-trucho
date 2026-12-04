import { describe, expect, it } from 'vitest';
import { applyAction, createMatch, type MatchState } from '../core/game';
import { aiAct } from './ai';

function actorOf(state: MatchState): 'A' | 'B' {
  return state.hand.pending ? state.hand.pending.awaiting : state.hand.turn;
}

describe('AI full match', () => {
  it('plays complete matches to 30 without stalling', () => {
    for (let game = 0; game < 5; game++) {
      let state = createMatch();
      let steps = 0;

      while (state.phase !== 'matchOver' && steps < 6000) {
        const action = aiAct(state, actorOf(state));
        expect(action).not.toBeNull();
        state = applyAction(state, action!);
        steps++;
      }

      expect(state.phase).toBe('matchOver');
      expect(Math.max(state.scores.A, state.scores.B)).toBeGreaterThanOrEqual(state.target);
      expect(Math.min(state.scores.A, state.scores.B)).toBeLessThan(state.target);
      expect(steps).toBeLessThan(6000);
    }
  });
});
