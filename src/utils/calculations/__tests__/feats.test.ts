import { describe, it, expect } from '@jest/globals';

import type { AbilityName, Feat } from '../../../models';
import {
  getFeatActions,
  getFeatSaveDc,
  getFeatTraits,
  getFeatsForEdition,
  getQualifyingFeats,
  getSelectedQualifyingFeats,
  qualifiesForFeat,
} from '../feats';

const abilities = (
  overrides: Partial<Record<AbilityName, number>> = {}
): Record<AbilityName, number> => ({
  strength: 10,
  dexterity: 10,
  constitution: 10,
  intelligence: 10,
  wisdom: 10,
  charisma: 10,
  ...overrides,
});

const makeFeat = (overrides: Partial<Feat>): Feat => ({
  name: 'Test Feat',
  edition: '2024',
  levelRequirement: 1,
  traits: [],
  actions: [],
  ...overrides,
});

describe('qualifiesForFeat', () => {
  it('rejects feats whose level requirement exceeds the druid level', () => {
    const feat = makeFeat({ levelRequirement: 4 });
    expect(qualifiesForFeat(feat, 3, abilities())).toBe(false);
    expect(qualifiesForFeat(feat, 4, abilities())).toBe(true);
  });

  it('allows feats with no ability prerequisites', () => {
    const feat = makeFeat({ levelRequirement: 1 });
    expect(qualifiesForFeat(feat, 2, abilities())).toBe(true);
  });

  it('requires a single ability prerequisite to be met', () => {
    const feat = makeFeat({
      abilityPrerequisites: [{ abilities: ['strength'], minScore: 13 }],
    });
    expect(qualifiesForFeat(feat, 2, abilities({ strength: 12 }))).toBe(false);
    expect(qualifiesForFeat(feat, 2, abilities({ strength: 13 }))).toBe(true);
  });

  it('treats an ability prerequisite as satisfied if ANY listed ability meets it (OR)', () => {
    const feat = makeFeat({
      abilityPrerequisites: [
        { abilities: ['strength', 'constitution'], minScore: 13 },
      ],
    });
    expect(
      qualifiesForFeat(feat, 2, abilities({ strength: 10, constitution: 10 }))
    ).toBe(false);
    expect(
      qualifiesForFeat(feat, 2, abilities({ strength: 10, constitution: 13 }))
    ).toBe(true);
  });

  it('requires all prerequisite entries to be satisfied (AND)', () => {
    const feat = makeFeat({
      abilityPrerequisites: [
        { abilities: ['strength'], minScore: 13 },
        { abilities: ['dexterity'], minScore: 13 },
      ],
    });
    expect(
      qualifiesForFeat(feat, 2, abilities({ strength: 13, dexterity: 12 }))
    ).toBe(false);
    expect(
      qualifiesForFeat(feat, 2, abilities({ strength: 13, dexterity: 13 }))
    ).toBe(true);
  });
});

describe('getSelectedQualifyingFeats', () => {
  it('returns only selected feats that exist and still qualify', () => {
    const selected = getSelectedQualifyingFeats(
      ['Mobile', 'Athlete', 'Nonexistent Feat'],
      '2014',
      2,
      abilities()
    );
    const names = selected.map((f) => f.name);
    expect(names).toContain('Mobile');
    expect(names).toContain('Athlete');
    expect(names).not.toContain('Nonexistent Feat');
  });

  it('drops a selected feat once the druid no longer qualifies', () => {
    // Grappler (2014) requires Strength 13
    const qualifying = getSelectedQualifyingFeats(
      ['Grappler'],
      '2014',
      5,
      abilities({ strength: 13 })
    );
    expect(qualifying.map((f) => f.name)).toContain('Grappler');

    const notQualifying = getSelectedQualifyingFeats(
      ['Grappler'],
      '2014',
      5,
      abilities({ strength: 12 })
    );
    expect(notQualifying).toHaveLength(0);
  });
});

describe('getQualifyingFeats', () => {
  it('excludes level-4 giant feats for a level-2 druid (2014)', () => {
    const names = getQualifyingFeats('2014', 2, abilities()).map((f) => f.name);
    expect(names).toContain('Alert');
    expect(names).not.toContain('Ember of the Fire Giant');
  });

  it('includes level-4 feats once the druid reaches level 4', () => {
    const names = getQualifyingFeats('2014', 4, abilities()).map((f) => f.name);
    expect(names).toContain('Ember of the Fire Giant');
  });
});

describe('feat flattening helpers', () => {
  it('flattens traits and actions across feats', () => {
    const feats: Feat[] = [
      makeFeat({
        name: 'A',
        traits: [{ source: 'feat', name: 'A trait', description: '' }],
      }),
      makeFeat({
        name: 'B',
        actions: [
          {
            source: 'feat',
            name: 'B action',
            actionType: 'Bonus Action',
            description: '',
          },
        ],
      }),
    ];
    expect(getFeatTraits(feats).map((t) => t.name)).toEqual(['A trait']);
    expect(getFeatActions(feats).map((a) => a.name)).toEqual(['B action']);
  });
});

describe('getFeatSaveDc', () => {
  it('computes 8 + proficiency bonus + the single governing ability modifier', () => {
    // Constitution 16 (+3), proficiency bonus +3 -> 8 + 3 + 3 = 14
    const dc = getFeatSaveDc(
      { abilityOptions: ['constitution'] },
      abilities({ constitution: 16 }),
      3
    );
    expect(dc).toBe(14);
  });

  it('uses the highest modifier among several governing abilities', () => {
    // Int 10 (+0), Wis 14 (+2), Cha 18 (+4), proficiency bonus +2 -> 8 + 2 + 4 = 14
    const dc = getFeatSaveDc(
      { abilityOptions: ['intelligence', 'wisdom', 'charisma'] },
      abilities({ intelligence: 10, wisdom: 14, charisma: 18 }),
      2
    );
    expect(dc).toBe(14);
  });

  it('reflects the ability scores passed in (e.g. beast Constitution while wildshaped)', () => {
    const base = getFeatSaveDc(
      { abilityOptions: ['constitution'] },
      abilities({ constitution: 12 }),
      3
    );
    const wildshaped = getFeatSaveDc(
      { abilityOptions: ['constitution'] },
      abilities({ constitution: 18 }),
      3
    );
    expect(base).toBe(12); // 8 + 3 + 1
    expect(wildshaped).toBe(15); // 8 + 3 + 4
  });
});

describe('authored feat data', () => {
  it('parses every feat in both editions through the qualification path', () => {
    for (const edition of ['2014', '2024'] as const) {
      const feats = getFeatsForEdition(edition);
      expect(feats.length).toBeGreaterThan(0);
      for (const feat of feats) {
        expect(feat.edition).toBe(edition);
        expect([1, 4]).toContain(feat.levelRequirement);
        // At least one wildshape-relevant clause
        expect(feat.traits.length + feat.actions.length).toBeGreaterThan(0);
        // Should not throw
        qualifiesForFeat(feat, 20, abilities({ strength: 20 }));
      }
    }
  });

  it('gives every feat action that imposes a saving throw a structured saveDc', () => {
    // Matches an action that forces a target to roll a save (so it sets a DC),
    // e.g. "must make a Dexterity saving throw" / "to make a Constitution
    // saving throw" / "must succeed on a Strength saving throw". Deliberately
    // excludes actions that reference the druid's own save (e.g. Bulwark's
    // "when you fail a Strength or Dexterity saving throw").
    const imposesSave = /\b(make|succeed on)\b[^.]*saving throw/i;
    for (const edition of ['2014', '2024'] as const) {
      for (const feat of getFeatsForEdition(edition)) {
        for (const action of feat.actions) {
          if (imposesSave.test(action.description)) {
            expect(action.saveDc).toBeDefined();
            expect(action.saveDc!.abilityOptions.length).toBeGreaterThan(0);
          }
          // No action should still embed the raw DC formula
          expect(action.description).not.toMatch(/DC 8 \+/);
        }
      }
    }
  });
});
