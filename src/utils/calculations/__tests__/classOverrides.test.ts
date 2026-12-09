import { describe, it, expect } from '@jest/globals';

import actions2014 from '../../../data/class_actions_2014.json';
import actions2024 from '../../../data/class_actions_2024.json';
import traits2014 from '../../../data/class_traits_2014.json';
import traits2024 from '../../../data/class_traits_2024.json';
import actionUpdates2014 from '../../../data/class_actions_updates_2014.json';
import actionUpdates2024 from '../../../data/class_actions_updates_2024.json';
import traitUpdates2014 from '../../../data/class_traits_updates_2014.json';
import traitUpdates2024 from '../../../data/class_traits_updates_2024.json';
import type { ClassAction, ClassTrait } from '../../../models';

/**
 * Verifies the wildshapeUsability overlays reach the class data files.
 */

interface Update {
  name: string;
  wildshapeUsability: string;
}

interface Named {
  name: string;
  wildshapeUsability?: string;
}

const pairs: { data: Named[]; updates: Update[]; label: string }[] = [
  {
    data: traits2024 as ClassTrait[],
    updates: traitUpdates2024 as Update[],
    label: 'class_traits_2024',
  },
  {
    data: traits2014 as ClassTrait[],
    updates: traitUpdates2014 as Update[],
    label: 'class_traits_2014',
  },
  {
    data: actions2024 as ClassAction[],
    updates: actionUpdates2024 as Update[],
    label: 'class_actions_2024',
  },
  {
    data: actions2014 as ClassAction[],
    updates: actionUpdates2014 as Update[],
    label: 'class_actions_2014',
  },
];

describe('class wildshapeUsability overlays', () => {
  for (const { data, updates, label } of pairs) {
    it(`applies every ${label} overlay entry onto a matching feature`, () => {
      for (const update of updates) {
        const feature = data.find((f) => f.name === update.name);
        expect(feature).toBeDefined();
        expect(feature?.wildshapeUsability).toBe(update.wildshapeUsability);
      }
    });

    it(`leaves ${label} features without an overlay entry unclassified`, () => {
      const overlaid = new Set(updates.map((u) => u.name));
      for (const feature of data) {
        if (!overlaid.has(feature.name)) {
          expect(feature.wildshapeUsability).toBeUndefined();
        }
      }
    });
  }

  it('classifies the Primal Order choices per issue #15', () => {
    const traits = traits2024 as ClassTrait[];
    const byName = (name: string) => traits.find((t) => t.name === name);

    expect(byName('Primal Order: Warden')?.wildshapeUsability).toBe('never');
    expect(byName('Primal Order: Magician')?.wildshapeUsability).toBe(
      'requiresBeastSpells'
    );
  });
});
