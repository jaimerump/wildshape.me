import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

interface CollapsibleSectionProps {
  title: string;
  subtitle?: string;
  defaultExpanded?: boolean;
  children: React.ReactNode;
}

/**
 * A section with a pressable header that toggles the visibility of its
 * contents. Used for long, optional sections (e.g. Feats, Spells) so they can
 * be collapsed out of the way.
 */
export function CollapsibleSection({
  title,
  subtitle,
  defaultExpanded = false,
  children,
}: CollapsibleSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View>
      <Pressable
        onPress={() => setExpanded((prev) => !prev)}
        className="flex-row items-center justify-between"
      >
        <Text className="text-lg font-semibold text-gray-800">{title}</Text>
        <Text className="text-base text-gray-500">{expanded ? '▾' : '▸'}</Text>
      </Pressable>

      {expanded && (
        <View className="mt-2">
          {subtitle !== undefined && (
            <Text className="text-sm text-gray-500 mb-3">{subtitle}</Text>
          )}
          {children}
        </View>
      )}
    </View>
  );
}
