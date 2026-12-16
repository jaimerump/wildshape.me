/**
 * Spell selection and resolution utilities.
 *
 * Only spells that interact with Wild Shape are modeled, and only their
 * wildshape-relevant clauses. A spell's stat-modifying clauses live on its
 * traits' `modifies`; clauses with no modeled stat are descriptive traits.
 * Spells are freely selectable (not gated by level).
 */

import type { Edition, Spell, SpellTrait } from '../../models';
import spells2014 from '../../data/spells_2014.json';
import spells2024 from '../../data/spells_2024.json';

const SPELLS_BY_EDITION: Record<Edition, Spell[]> = {
  '2014': spells2014 as Spell[],
  '2024': spells2024 as Spell[],
};

/**
 * Returns all spells defined for an edition.
 */
export function getSpellsForEdition(edition: Edition): Spell[] {
  return SPELLS_BY_EDITION[edition];
}

/**
 * Resolves selected spell names to their Spell definitions for an edition.
 */
export function getSelectedSpells(
  spellNames: string[],
  edition: Edition
): Spell[] {
  return getSpellsForEdition(edition).filter((spell) =>
    spellNames.includes(spell.name)
  );
}

/**
 * Flattens a list of spells into their traits.
 */
export function getSpellTraits(spells: Spell[]): SpellTrait[] {
  return spells.flatMap((spell) => spell.traits);
}
