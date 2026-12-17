import { describe, it, expect } from '@jest/globals';

import {
  addDamageDie,
  subtractDamageDie,
  hasDamageSubtraction,
} from '../damage';

describe('addDamageDie', () => {
  it('interpolates the die after the dice term, before a flat modifier', () => {
    expect(addDamageDie('2d6+3', '1d4')).toBe('2d6+1d4+3');
  });

  it('appends when there is no flat modifier', () => {
    expect(addDamageDie('7d6', '1d4')).toBe('7d6+1d4');
  });

  it('preserves an existing negative modifier', () => {
    expect(addDamageDie('1d4-1', '1d4')).toBe('1d4+1d4-1');
  });

  it('leaves an empty or unparseable expression unchanged', () => {
    expect(addDamageDie('', '1d4')).toBe('');
    expect(addDamageDie('special', '1d4')).toBe('special');
  });
});

describe('subtractDamageDie', () => {
  it('interpolates a subtracted die after the dice term', () => {
    expect(subtractDamageDie('2d6+3', '1d4')).toBe('2d6-1d4+3');
  });

  it('appends when there is no flat modifier', () => {
    expect(subtractDamageDie('7d6', '1d4')).toBe('7d6-1d4');
  });

  it('leaves an empty or unparseable expression unchanged', () => {
    expect(subtractDamageDie('', '1d4')).toBe('');
  });
});

describe('hasDamageSubtraction', () => {
  it('is true when the expression contains any subtraction', () => {
    expect(hasDamageSubtraction('2d6-1d4+3')).toBe(true);
    expect(hasDamageSubtraction('1d4-1')).toBe(true);
  });

  it('is false for purely additive expressions', () => {
    expect(hasDamageSubtraction('2d6+1d4+3')).toBe(false);
    expect(hasDamageSubtraction('7d6')).toBe(false);
  });
});
