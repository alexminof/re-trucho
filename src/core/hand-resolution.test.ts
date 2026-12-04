import { describe, expect, it } from 'vitest';
import { resolveHand } from './hand-resolution';

describe('hand resolution', () => {
  it('wins with two rounds', () => {
    expect(resolveHand(['A', 'B', 'A'], 'A')).toBe('A');
    expect(resolveHand(['B', 'A', 'B'], 'A')).toBe('B');
  });

  it('wins two rounds in a row', () => {
    expect(resolveHand(['B', 'B'], 'A')).toBe('B');
  });

  it('gives the hand to the round two winner after a first-round parda', () => {
    expect(resolveHand(['parda', 'B'], 'A')).toBe('B');
  });

  it('gives the hand to the round one winner after a second-round parda', () => {
    expect(resolveHand(['A', 'parda', 'B'], 'A')).toBe('A');
  });

  it('gives a split plus parda to the mano', () => {
    expect(resolveHand(['B', 'A', 'parda'], 'A')).toBe('A');
  });

  it('gives all parda to the mano', () => {
    expect(resolveHand(['parda', 'parda', 'parda'], 'B')).toBe('B');
  });
});
