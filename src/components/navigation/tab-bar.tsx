import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';

import { palette } from '@/theme/tokens';

export type TabItem = {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconOn: keyof typeof Ionicons.glyphMap;
};

export type TabBarProps = {
  tabs: TabItem[];
  current: string;
  onSelect: (name: string) => void;
};

const TINT = '#FFFFFF';

/**
 * Docked 84pt row with a vertical fade, laid out as the last child of the
 * screen column so it sits on the bottom edge instead of inside the navigator.
 */
export function TabBar({ tabs, current, onSelect }: TabBarProps) {
  return (
    <View style={{ height: 84, flexDirection: 'row', paddingBottom: 10, position: 'relative' }}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(31,31,31,0)', 'rgba(31,31,31,0.72)', palette.surfaceRaised, palette.surfaceRaised]}
        locations={[0, 0.28, 0.58, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />
      {tabs.map((tab) => {
        const selected = tab.name === current;
        return (
          <Pressable
            key={tab.name}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(tab.name)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 5 }}
          >
            <Ionicons name={selected ? tab.icon : tab.iconOn} size={24} color={TINT} />
            <Text style={{ color: TINT, fontSize: 10, fontWeight: selected ? '700' : '500' }} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
