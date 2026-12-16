import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { AbilityScoreInput } from '../components/AbilityScoreInput';
import { ClassActionsSection } from '../components/ClassActionsSection';
import { FeatsSection } from '../components/FeatsSection';
import { SpellsSection } from '../components/SpellsSection';
import { PassiveTraitsSection } from '../components/PassiveTraitsSection';
import { SavingThrowsSection } from '../components/SavingThrowsSection';
import { SkillsSection } from '../components/SkillsSection';
import { DruidCircleSelect } from '../components/DruidCircleSelect';
import { EditionSelector } from '../components/EditionSelector';
import { LevelInput } from '../components/LevelInput';
import { NameInput } from '../components/NameInput';
import { AbilityName } from '../models';

const ABILITY_NAMES: AbilityName[] = [
  'strength',
  'dexterity',
  'constitution',
  'intelligence',
  'wisdom',
  'charisma',
];

export function CharacterSetupScreen() {
  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerClassName="px-4 py-6"
    >
      <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
        <Text className="text-lg font-semibold mb-2 text-gray-800">
          Druid Name
        </Text>
        <NameInput />
      </View>

      <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
        <Text className="text-lg font-semibold mb-2 text-gray-800">
          Edition
        </Text>
        <EditionSelector />
      </View>

      <View className="bg-white rounded-xl p-4 mb-4 shadow-sm">
        <View className="flex-col md:flex-row gap-4 items-start">
          <LevelInput />
          <DruidCircleSelect />
        </View>
      </View>

      <View className="bg-white rounded-xl p-4 shadow-sm">
        <Text className="text-lg font-semibold mb-4 text-gray-800">
          Ability Scores
        </Text>
        <View className="flex-row flex-wrap gap-y-4">
          {ABILITY_NAMES.map((ability) => (
            <View key={ability} className="w-1/2 md:w-1/3 items-center">
              <AbilityScoreInput ability={ability} />
            </View>
          ))}
        </View>
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <SavingThrowsSection />
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <SkillsSection />
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <FeatsSection />
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <SpellsSection />
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <PassiveTraitsSection />
      </View>

      <View className="bg-white rounded-xl p-4 mt-4 shadow-sm">
        <ClassActionsSection />
      </View>
    </ScrollView>
  );
}
