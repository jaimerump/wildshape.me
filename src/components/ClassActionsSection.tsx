import React from 'react';
import { Text, View } from 'react-native';

import actions2014 from '../data/class_actions_2014.json';
import actions2024 from '../data/class_actions_2024.json';
import {
  AbilityName,
  ClassAction,
  DnDClass,
  Edition,
  SpeciesAction,
} from '../models';
import { useDruidStore } from '../store/useDruidStore';
import { getActiveClassActions } from '../utils/calculations/classFeatures';
import {
  getFeatSaveDc,
  getSelectedQualifyingFeats,
} from '../utils/calculations/feats';
import { getProficiencyBonusFromLevel } from '../utils/calculations/proficiencyBonus';
import { hasDamageSubtraction } from '../utils/calculations/damage';
import { filterActionsForWildshape } from '../utils/calculations/wildshapeRelevance';

interface DisplayAction {
  name: string;
  actionType: string;
  levelRequirement: number;
  sourceLabel: string;
  attackType?: string;
  toHitBonus?: number;
  reach?: number;
  range?: string;
  targets?: number;
  damage?: string;
  damageType?: string;
  alternativeDamageTypes?: string[];
  description: string;
  additionalEffects?: string;
  saveDc?: number;
}

interface Props {
  beastActions?: SpeciesAction[];
  beastName?: string;
  /** When true, hide class actions that aren't usable in beast form. */
  wildshaped?: boolean;
  /** Whether the druid has the Beast Spells feature (only used when wildshaped). */
  beastSpellsAvailable?: boolean;
  /**
   * Ability scores used to compute feat save DCs. Defaults to the druid's own
   * scores; the Wild Shape screen passes the hybrid (beast physical / druid
   * mental) scores so e.g. a Constitution-based DC uses the beast's score.
   */
  abilityScores?: Record<AbilityName, number>;
  /** Proficiency bonus used to compute feat save DCs. Defaults to the druid's. */
  proficiencyBonus?: number;
}

const CLASS_DEFS: Record<Edition, DnDClass> = {
  '2014': {
    name: 'Druid',
    edition: '2014',
    subclassUnlockLevel: 2,
    traits: [],
    actions: actions2014 as ClassAction[],
  },
  '2024': {
    name: 'Druid',
    edition: '2024',
    subclassUnlockLevel: 3,
    traits: [],
    actions: actions2024 as ClassAction[],
  },
};

export function ClassActionsSection({
  beastActions,
  beastName,
  wildshaped = false,
  beastSpellsAvailable = false,
  abilityScores,
  proficiencyBonus,
}: Props) {
  const edition = useDruidStore((s) => s.edition);
  const druidLevel = useDruidStore((s) => s.druidLevel);
  const druidCircle = useDruidStore((s) => s.druidCircle);
  const feats = useDruidStore((s) => s.feats);
  const strength = useDruidStore((s) => s.strength);
  const dexterity = useDruidStore((s) => s.dexterity);
  const constitution = useDruidStore((s) => s.constitution);
  const intelligence = useDruidStore((s) => s.intelligence);
  const wisdom = useDruidStore((s) => s.wisdom);
  const charisma = useDruidStore((s) => s.charisma);

  const activeClassActions = getActiveClassActions(
    CLASS_DEFS[edition],
    druidLevel,
    druidCircle
  );

  const visibleClassActions = wildshaped
    ? filterActionsForWildshape(activeClassActions, beastSpellsAvailable)
    : activeClassActions;

  const abilities: Record<AbilityName, number> = {
    strength,
    dexterity,
    constitution,
    intelligence,
    wisdom,
    charisma,
  };
  const selectedFeats = getSelectedQualifyingFeats(
    feats,
    edition,
    druidLevel,
    abilities
  );

  // Ability scores and proficiency bonus used to compute feat save DCs. While
  // wildshaped the caller passes the hybrid scores and retained PB.
  const dcAbilities = abilityScores ?? abilities;
  const dcProficiencyBonus =
    proficiencyBonus ?? getProficiencyBonusFromLevel(druidLevel);

  const allActions: DisplayAction[] = [
    ...visibleClassActions.map((a) => ({
      name: a.name,
      actionType: a.actionType,
      levelRequirement: a.levelRequirement,
      sourceLabel: a.subclass ?? a.className,
      attackType: a.attackType,
      toHitBonus: a.toHitBonus,
      reach: a.reach,
      range: a.range,
      targets: a.targets,
      damage: a.damage,
      damageType: a.damageType,
      description: a.description,
      additionalEffects: a.additionalEffects,
    })),
    ...(beastActions ?? []).map((a) => ({
      name: a.name,
      actionType: a.actionType,
      levelRequirement: 1,
      sourceLabel: beastName ?? 'Beast Form',
      attackType: a.attackType,
      toHitBonus: a.toHitBonus,
      reach: a.reach,
      range: a.range,
      targets: a.targets,
      damage: a.damage,
      damageType: a.damageType,
      alternativeDamageTypes: a.alternativeDamageTypes,
      description: a.description,
      additionalEffects: a.additionalEffects,
    })),
    ...selectedFeats.flatMap((feat) =>
      feat.actions.map((a) => ({
        name: a.name,
        actionType: a.actionType,
        levelRequirement: feat.levelRequirement,
        sourceLabel: feat.name,
        attackType: a.attackType,
        toHitBonus: a.toHitBonus,
        reach: a.reach,
        range: a.range,
        targets: a.targets,
        damage: a.damage,
        damageType: a.damageType,
        alternativeDamageTypes: a.alternativeDamageTypes,
        description: a.description,
        additionalEffects: a.additionalEffects,
        saveDc: a.saveDc
          ? getFeatSaveDc(a.saveDc, dcAbilities, dcProficiencyBonus)
          : undefined,
      }))
    ),
  ];

  const sortedActions = [...allActions].sort((a, b) => {
    if (a.levelRequirement !== b.levelRequirement) {
      return a.levelRequirement - b.levelRequirement;
    }
    return a.name.localeCompare(b.name);
  });

  if (sortedActions.length === 0) return null;

  return (
    <View>
      <View className="border-t border-gray-200 my-3" />
      <Text className="text-lg font-semibold mb-4 text-gray-800">Actions</Text>
      {sortedActions.map((action, index) => (
        <View
          key={`${action.sourceLabel}-${action.name}`}
          className={index > 0 ? 'border-t border-gray-100 mt-3 pt-3' : ''}
        >
          <View className="flex-row items-baseline gap-2 flex-wrap">
            <Text className="font-semibold text-gray-800">{action.name}</Text>
            <Text className="text-xs text-green-700">
              Level {action.levelRequirement}
            </Text>
            <Text className="text-xs text-gray-500">{action.sourceLabel}</Text>
            <View className="bg-blue-100 rounded px-1.5 py-0.5">
              <Text className="text-xs text-blue-700">{action.actionType}</Text>
            </View>
          </View>
          {(action.attackType ||
            action.toHitBonus != null ||
            action.reach != null ||
            action.range ||
            action.targets != null ||
            action.damage ||
            action.damageType ||
            action.saveDc != null) && (
            <View className="flex-row items-center gap-2 flex-wrap mt-1">
              {action.attackType && (
                <Text className="text-xs text-orange-700">
                  {action.attackType}
                </Text>
              )}
              {action.toHitBonus != null && (
                <Text className="text-xs text-gray-500">
                  {action.toHitBonus >= 0 ? '+' : ''}
                  {action.toHitBonus} to hit
                </Text>
              )}
              {action.reach != null && (
                <Text className="text-xs text-gray-500">
                  {action.reach} ft. reach
                </Text>
              )}
              {action.range && (
                <Text className="text-xs text-gray-500">
                  Range: {action.range}
                </Text>
              )}
              {action.targets != null && (
                <Text className="text-xs text-gray-500">
                  {action.targets} target{action.targets !== 1 ? 's' : ''}
                </Text>
              )}
              {(action.damage || action.damageType) && (
                <Text className="text-xs text-gray-500">
                  {[action.damage, action.damageType].filter(Boolean).join(' ')}
                  {action.damageType && action.alternativeDamageTypes?.length
                    ? ` or ${action.alternativeDamageTypes.join(' or ')}`
                    : ''}
                  {action.damage && hasDamageSubtraction(action.damage)
                    ? ' (minimum 1)'
                    : ''}
                </Text>
              )}
              {action.saveDc != null && (
                <Text className="text-xs text-gray-500">
                  Save DC {action.saveDc}
                </Text>
              )}
            </View>
          )}
          <Text className="text-sm text-gray-600 mt-1">
            {action.description}
          </Text>
          {action.additionalEffects && (
            <Text className="text-xs text-gray-500 mt-1 italic">
              {action.additionalEffects}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
