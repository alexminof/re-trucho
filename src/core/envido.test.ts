import { describe, expect, it } from 'vitest';
import type { Card } from './cards';
import { envidoTanto, envidoValue } from './envido';

const card = (rank: Card['rank'], suit: Card['suit']): Card => ({ rank, suit });

describe('envido value', () => {
  it('uses face value for 1 through 7', () => {
    expect(envidoValue(card(7, 'oros'))).toBe(7);
    expect(envidoValue(card(1, 'espadas'))).toBe(1);
  });

  it('scores figures as 0', () => {
    expect(envidoValue(card(10, 'oros'))).toBe(0);
    expect(envidoValue(card(11, 'oros'))).toBe(0);
    expect(envidoValue(card(12, 'oros'))).toBe(0);
  });
});

describe('envido tanto', () => {
  it('adds 20 to the best same-suit pair', () => {
    expect(envidoTanto([card(3, 'espadas'), card(2, 'espadas'), card(12, 'oros')])).toBe(25);
  });

  it('scores 20 for two figures of the same suit', () => {
    expect(envidoTanto([card(10, 'oros'), card(11, 'oros'), card(4, 'copas')])).toBe(20);
  });

  it('falls back to the highest card when no suits match', () => {
    expect(envidoTanto([card(7, 'espadas'), card(6, 'copas'), card(5, 'oros')])).toBe(7);
  });

  it('picks the best pair when all three share a suit', () => {
    expect(envidoTanto([card(7, 'oros'), card(6, 'oros'), card(5, 'oros')])).toBe(33);
  });
});
