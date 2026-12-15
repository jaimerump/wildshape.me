/**
 * Feat selection and resolution utilities.
 *
 * Only feats that interact with Wild Shape are modeled, and only their
 * wildshape-relevant clauses. A feat's stat-modifying clauses live on its
 * traits' `modifies`, passive benefits are traits, and active abilities are
 * actions.
 */

import type {
  AbilityName,
  Edition,
  Feat,
  FeatAction,
  FeatTrait,
  SaveDc,
} from '../../models';
import feats2014 from '../../data/feats_2014.json';
import feats2024 from '../../data/feats_2024.json';
import { getAbilityModifier } from './abilityScores';

const FEATS_BY_EDITION: Record<Edition, Feat[]> = {
  '2014': feats2014 as Feat[],
  '2024': feats2024 as Feat[],
};

/**
 * Returns all feats defined for an edition.
 */
export function getFeatsForEdition(edition: Edition): Feat[] {
  return FEATS_BY_EDITION[edition];
}

/**
 * Returns whether a druid meets a feat's level and ability-score
 * prerequisites.
 *
 * Each ability prerequisite is satisfied if ANY of its listed abilities meets
 * the minimum score; all prerequisites must be satisfied.
 */
export function qualifiesForFeat(
  feat: Feat,
  druidLevel: number,
  abilities: Record<AbilityName, number>
): boolean {
  if (druidLevel < feat.levelRequirement) {
    return false;
  }

  if (!feat.abilityPrerequisites) {
    return true;
  }

  return feat.abilityPrerequisites.every((prereq) =>
    prereq.abilities.some((ability) => abilities[ability] >= prereq.minScore)
  );
}

/**
 * Returns the feats in an edition that the druid currently qualifies for.
 */
export function getQualifyingFeats(
  edition: Edition,
  druidLevel: number,
  abilities: Record<AbilityName, number>
): Feat[] {
  return getFeatsForEdition(edition).filter((feat) =>
    qualifiesForFeat(feat, druidLevel, abilities)
  );
}

/**
 * Resolves selected feat names to their Feat definitions, keeping only those
 * the druid still qualifies for.
 */
export function getSelectedQualifyingFeats(
  featNames: string[],
  edition: Edition,
  druidLevel: number,
  abilities: Record<AbilityName, number>
): Feat[] {
  return getFeatsForEdition(edition).filter(
    (feat) =>
      featNames.includes(feat.name) &&
      qualifiesForFeat(feat, druidLevel, abilities)
  );
}

/**
 * Flattens a list of feats into their passive traits.
 */
export function getFeatTraits(feats: Feat[]): FeatTrait[] {
  return feats.flatMap((feat) => feat.traits);
}

/**
 * Flattens a list of feats into their active actions.
 */
export function getFeatActions(feats: Feat[]): FeatAction[] {
  return feats.flatMap((feat) => feat.actions);
}

/**
 * Calculates a feat ability's saving throw DC:
 * `8 + proficiency bonus + the highest modifier among the governing abilities`.
 *
 * While wildshaped, pass the hybrid ability scores (beast physical, druid
 * mental) so e.g. a Constitution-based DC uses the beast's Constitution.
 */
export function getFeatSaveDc(
  saveDc: SaveDc,
  abilities: Record<AbilityName, number>,
  proficiencyBonus: number
): number {
  const bestModifier = Math.max(
    ...saveDc.abilityOptions.map((ability) =>
      getAbilityModifier(abilities[ability])
    )
  );
  return 8 + proficiencyBonus + bestModifier;
}
