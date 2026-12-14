import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { AbilityName, Feat } from '../models';
import { useDruidStore } from '../store/useDruidStore';
import {
  getFeatsForEdition,
  qualifiesForFeat,
} from '../utils/calculations/feats';

const ABILITY_ABBREV: Record<AbilityName, string> = {
  strength: 'Str',
  dexterity: 'Dex',
  constitution: 'Con',
  intelligence: 'Int',
  wisdom: 'Wis',
  charisma: 'Cha',
};

/**
 * Builds a short human-readable prerequisite string, e.g.
 * "Level 4 · Str or Con 13".
 */
function requirementText(feat: Feat): string {
  const parts: string[] = [];
  if (feat.levelRequirement > 1) {
    parts.push(`Level ${feat.levelRequirement}`);
  }
  for (const prereq of feat.abilityPrerequisites ?? []) {
    const abilities = prereq.abilities
      .map((a) => ABILITY_ABBREV[a])
      .join(' or ');
    parts.push(`${abilities} ${prereq.minScore}`);
  }
  return parts.join(' · ');
}

/**
 * A one-line summary of what the feat grants while wildshaped.
 */
function summaryText(feat: Feat): string {
  const clause = feat.traits[0] ?? feat.actions[0];
  return clause?.description ?? '';
}

interface FeatRowProps {
  feat: Feat;
  selected: boolean;
  qualified: boolean;
  onToggle: () => void;
}

function FeatRow({ feat, selected, qualified, onToggle }: FeatRowProps) {
  const requirement = requirementText(feat);

  return (
    <Pressable
      onPress={qualified ? onToggle : undefined}
      disabled={!qualified}
      className={`flex-row items-start gap-3 py-2 px-2 ${
        qualified ? '' : 'opacity-50'
      }`}
    >
      <View
        className={`w-6 h-6 mt-0.5 rounded-full border-2 border-green-700 items-center justify-center ${
          selected ? 'bg-green-700' : 'bg-transparent'
        }`}
      >
        {selected && <Text className="text-white text-xs font-bold">✓</Text>}
      </View>
      <View className="flex-1">
        <View className="flex-row items-baseline gap-2 flex-wrap">
          <Text className="font-semibold text-gray-800">{feat.name}</Text>
          {requirement !== '' && (
            <Text className="text-xs text-gray-500">{requirement}</Text>
          )}
        </View>
        <Text className="text-sm text-gray-600 mt-0.5">
          {summaryText(feat)}
        </Text>
      </View>
    </Pressable>
  );
}

export function FeatsSection() {
  const edition = useDruidStore((s) => s.edition);
  const druidLevel = useDruidStore((s) => s.druidLevel);
  const selectedFeats = useDruidStore((s) => s.feats);
  const toggleFeat = useDruidStore((s) => s.toggleFeat);
  const strength = useDruidStore((s) => s.strength);
  const dexterity = useDruidStore((s) => s.dexterity);
  const constitution = useDruidStore((s) => s.constitution);
  const intelligence = useDruidStore((s) => s.intelligence);
  const wisdom = useDruidStore((s) => s.wisdom);
  const charisma = useDruidStore((s) => s.charisma);

  const abilities: Record<AbilityName, number> = {
    strength,
    dexterity,
    constitution,
    intelligence,
    wisdom,
    charisma,
  };

  const feats = [...getFeatsForEdition(edition)].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return (
    <View>
      <Text className="text-lg font-semibold mb-1 text-gray-800">Feats</Text>
      <Text className="text-sm text-gray-500 mb-3">
        Only feats that interact with Wild Shape are listed. Feats you do not
        qualify for are dimmed.
      </Text>
      {feats.map((feat, index) => (
        <View
          key={feat.name}
          className={index > 0 ? 'border-t border-gray-100' : ''}
        >
          <FeatRow
            feat={feat}
            selected={selectedFeats.includes(feat.name)}
            qualified={qualifiesForFeat(feat, druidLevel, abilities)}
            onToggle={() => toggleFeat(feat.name)}
          />
        </View>
      ))}
    </View>
  );
}
