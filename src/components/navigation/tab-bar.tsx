import { Reicon } from '@/components/ui/icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/theme/tokens';

export type TabItem = {
  name: string;
  label: string;
  icon: keyof typeof Reicon.glyphMap;
  iconOn: keyof typeof Reicon.glyphMap;
};

export type TabBarProps = {
  tabs: TabItem[];
  current: string;
  onSelect: (name: string) => void;
};

export function TabBar({ tabs, current, onSelect }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom - 12, 8);
  return (
    <View style={{ height: 44 + bottomPadding, flexDirection: 'row', paddingBottom: bottomPadding, position: 'relative' }}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.72)', palette.ink, palette.ink]}
        locations={[0, 0.48, 0.78, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: -64, right: 0, bottom: 0, left: 0 }}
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
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <Reicon name={selected ? tab.icon : tab.iconOn} size={28} color={selected ? palette.text : palette.textMuted} />
          </Pressable>
        );
      })}
    </View>
  );
}
