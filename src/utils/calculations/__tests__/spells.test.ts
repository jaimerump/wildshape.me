import { describe, it, expect } from '@jest/globals';

import type { Spell } from '../../../models';
import {
  getSelectedSpells,
  getSpellTraits,
  getSpellsForEdition,
} from '../spells';

const makeSpell = (overrides: Partial<Spell>): Spell => ({
  name: 'Test Spell',
  edition: '2024',
  spellLevel: 1,
  traits: [],
  ...overrides,
});

describe('getSelectedSpells', () => {
  it('resolves selected spell names to their definitions', () => {
    const selected = getSelectedSpells(['Barkskin', 'Jump'], '2024');
    expect(selected.map((s) => s.name).sort()).toEqual(['Barkskin', 'Jump']);
  });

  it('ignores names that do not exist in the edition', () => {
    const selected = getSelectedSpells(['Barkskin', 'Not A Spell'], '2024');
    expect(selected.map((s) => s.name)).toEqual(['Barkskin']);
  });

  it('returns an empty list when nothing is selected', () => {
    expect(getSelectedSpells([], '2024')).toEqual([]);
  });
});

describe('getSpellTraits', () => {
  it('flattens the traits of the given spells', () => {
    const spells = [
      makeSpell({ traits: [{ source: 'spell', name: 'A', description: 'a' }] }),
      makeSpell({ traits: [{ source: 'spell', name: 'B', description: 'b' }] }),
    ];
    expect(getSpellTraits(spells).map((t) => t.name)).toEqual(['A', 'B']);
  });
});

describe('authored spell data', () => {
  it('parses every spell in both editions with valid fields', () => {
    for (const edition of ['2014', '2024'] as const) {
      const spells = getSpellsForEdition(edition);
      expect(spells.length).toBeGreaterThan(0);
      for (const spell of spells) {
        expect(spell.edition).toBe(edition);
        expect(spell.spellLevel).toBeGreaterThanOrEqual(1);
        expect(spell.spellLevel).toBeLessThanOrEqual(9);
        // At least one wildshape-relevant clause
        expect(spell.traits.length).toBeGreaterThan(0);
      }
    }
  });

  it('sets Barkskin to the edition-appropriate AC floor', () => {
    const findBarkskinAc = (edition: '2014' | '2024') => {
      const barkskin = getSpellsForEdition(edition).find(
        (s) => s.name === 'Barkskin'
      );
      const mod = barkskin?.traits[0].modifies?.find(
        (m) => m.field === 'armorClass'
      );
      return mod?.value;
    };
    expect(findBarkskinAc('2014')).toBe(16);
    expect(findBarkskinAc('2024')).toBe(17);
  });
});
