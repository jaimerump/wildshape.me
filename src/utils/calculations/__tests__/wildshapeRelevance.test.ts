import { describe, it, expect } from '@jest/globals';

import type {
  ClassAction,
  ClassTrait,
  SpeciesTrait,
  WildshapeUsability,
} from '../../../models';
import {
  filterActionsForWildshape,
  filterTraitsForWildshape,
  hasBeastSpells,
  isUsableWhileWildshaped,
} from '../wildshapeRelevance';

function makeTrait(
  name: string,
  wildshapeUsability?: WildshapeUsability
): ClassTrait {
  return {
    source: 'class',
    name,
    description: `${name} description`,
    className: 'Druid',
    levelRequirement: 1,
    ...(wildshapeUsability !== undefined ? { wildshapeUsability } : {}),
  };
}

function makeAction(
  name: string,
  wildshapeUsability?: WildshapeUsability
): ClassAction {
  return {
    source: 'class',
    name,
    description: `${name} description`,
    className: 'Druid',
    levelRequirement: 1,
    actionType: 'Action',
    ...(wildshapeUsability !== undefined ? { wildshapeUsability } : {}),
  };
}

const speciesTrait: SpeciesTrait = {
  source: 'species',
  name: 'Keen Hearing',
  description: 'advantage on hearing-based Perception',
};

describe('hasBeastSpells', () => {
  it('is true when the Beast Spells class trait is present', () => {
    expect(hasBeastSpells([makeTrait('Beast Spells'), speciesTrait])).toBe(
      true
    );
  });

  it('is false when Beast Spells is absent', () => {
    expect(hasBeastSpells([makeTrait('Druidic'), speciesTrait])).toBe(false);
  });

  it('ignores non-class features named Beast Spells', () => {
    const impostor: SpeciesTrait = {
      source: 'species',
      name: 'Beast Spells',
      description: 'not the class feature',
    };
    expect(hasBeastSpells([impostor])).toBe(false);
  });
});

describe('isUsableWhileWildshaped', () => {
  it('keeps non-class features regardless of Beast Spells', () => {
    expect(isUsableWhileWildshaped(speciesTrait, false)).toBe(true);
  });

  it("treats a class feature with no classification as 'always'", () => {
    expect(isUsableWhileWildshaped(makeTrait('Primal Strike'), false)).toBe(
      true
    );
  });

  it("hides 'never' features even with Beast Spells", () => {
    expect(isUsableWhileWildshaped(makeTrait('Druidic', 'never'), true)).toBe(
      false
    );
  });

  it("hides 'requiresBeastSpells' features without Beast Spells", () => {
    expect(
      isUsableWhileWildshaped(
        makeAction('Wild Companion', 'requiresBeastSpells'),
        false
      )
    ).toBe(false);
  });

  it("shows 'requiresBeastSpells' features once Beast Spells is available", () => {
    expect(
      isUsableWhileWildshaped(
        makeAction('Wild Companion', 'requiresBeastSpells'),
        true
      )
    ).toBe(true);
  });
});

describe('filterTraitsForWildshape', () => {
  const traits: ClassTrait[] = [
    makeTrait('Primal Strike'),
    makeTrait('Druidic', 'never'),
    makeTrait('Primal Order: Magician', 'requiresBeastSpells'),
  ];

  it('drops never and requiresBeastSpells traits without Beast Spells', () => {
    expect(filterTraitsForWildshape(traits, false).map((t) => t.name)).toEqual([
      'Primal Strike',
    ]);
  });

  it('keeps requiresBeastSpells traits with Beast Spells, still dropping never', () => {
    expect(filterTraitsForWildshape(traits, true).map((t) => t.name)).toEqual([
      'Primal Strike',
      'Primal Order: Magician',
    ]);
  });
});

describe('filterActionsForWildshape', () => {
  const actions: ClassAction[] = [
    makeAction('Wrath of the Sea'),
    makeAction('Wild Companion', 'requiresBeastSpells'),
  ];

  it('drops requiresBeastSpells actions without Beast Spells', () => {
    expect(
      filterActionsForWildshape(actions, false).map((a) => a.name)
    ).toEqual(['Wrath of the Sea']);
  });

  it('keeps requiresBeastSpells actions with Beast Spells', () => {
    expect(filterActionsForWildshape(actions, true).map((a) => a.name)).toEqual(
      ['Wrath of the Sea', 'Wild Companion']
    );
  });
});
