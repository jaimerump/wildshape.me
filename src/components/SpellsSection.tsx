import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Spell } from '../models';
import { useDruidStore } from '../store/useDruidStore';
import { getSpellsForEdition } from '../utils/calculations/spells';

/**
 * A one-line summary of what the spell grants while wildshaped.
 */
function summaryText(spell: Spell): string {
  return spell.traits[0]?.description ?? '';
}

interface SpellRowProps {
  spell: Spell;
  selected: boolean;
  onToggle: () => void;
}

function SpellRow({ spell, selected, onToggle }: SpellRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      className="flex-row items-start gap-3 py-2 px-2"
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
          <Text className="font-semibold text-gray-800">{spell.name}</Text>
          <Text className="text-xs text-gray-500">
            Level {spell.spellLevel}
          </Text>
        </View>
        <Text className="text-sm text-gray-600 mt-0.5">
          {summaryText(spell)}
        </Text>
      </View>
    </Pressable>
  );
}

export function SpellsSection() {
  const edition = useDruidStore((s) => s.edition);
  const selectedSpells = useDruidStore((s) => s.spells);
  const toggleSpell = useDruidStore((s) => s.toggleSpell);

  const spells = [...getSpellsForEdition(edition)].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return (
    <View>
      <Text className="text-lg font-semibold mb-1 text-gray-800">Spells</Text>
      <Text className="text-sm text-gray-500 mb-3">
        Spells you can concentrate on while Wild Shaped that affect your beast
        form. Select those currently active.
      </Text>
      {spells.map((spell, index) => (
        <View
          key={spell.name}
          className={index > 0 ? 'border-t border-gray-100' : ''}
        >
          <SpellRow
            spell={spell}
            selected={selectedSpells.includes(spell.name)}
            onToggle={() => toggleSpell(spell.name)}
          />
        </View>
      ))}
    </View>
  );
}
