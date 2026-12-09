/**
 * Filtering for features that aren't relevant while wildshaped.
 *
 * Only class features carry a wildshapeUsability classification; species, feat,
 * and equipment features are always kept. A class feature is usable while
 * wildshaped unless it is 'never', or it is 'requiresBeastSpells' and the druid
 * does not yet have the Beast Spells feature.
 */

import type { Trait, Action } from '../../models';

/**
 * Whether the druid can cast spells while wildshaped, i.e. has the Beast Spells
 * class trait among their active traits.
 */
export function hasBeastSpells(traits: Trait[]): boolean {
  return traits.some((t) => t.source === 'class' && t.name === 'Beast Spells');
}

/**
 * Whether a single trait or action is usable while wildshaped.
 *
 * @param feature - The trait or action to check
 * @param beastSpellsAvailable - Whether the druid has the Beast Spells feature
 */
export function isUsableWhileWildshaped(
  feature: Trait | Action,
  beastSpellsAvailable: boolean
): boolean {
  if (feature.source !== 'class') {
    return true;
  }

  switch (feature.wildshapeUsability) {
    case 'never':
      return false;
    case 'requiresBeastSpells':
      return beastSpellsAvailable;
    default:
      return true;
  }
}

/**
 * Returns the traits usable while wildshaped.
 */
export function filterTraitsForWildshape<T extends Trait>(
  traits: T[],
  beastSpellsAvailable: boolean
): T[] {
  return traits.filter((t) => isUsableWhileWildshaped(t, beastSpellsAvailable));
}

/**
 * Returns the actions usable while wildshaped.
 */
export function filterActionsForWildshape<T extends Action>(
  actions: T[],
  beastSpellsAvailable: boolean
): T[] {
  return actions.filter((a) =>
    isUsableWhileWildshaped(a, beastSpellsAvailable)
  );
}
