import { useTheme } from '@/theme/use-theme';
import { Reicon } from '@/components/ui/icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/text';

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
  variant?: 'default' | 'student';
};

export function TabBar({ tabs, current, onSelect, variant = 'default' }: TabBarProps) {
  const { palette, mode: themeMode } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom - 12, 8);
  const items = tabs.map((tab) => {
    const selected = tab.name === current;
    return (
      <Pressable
        key={tab.name}
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected }}
        hitSlop={variant === 'student' ? { top: 4, bottom: 4 } : undefined}
        onPress={() => onSelect(tab.name)}
        style={variant === 'student' ? { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: selected ? palette.surface : 'transparent' } : { flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <Reicon name={selected ? tab.icon : tab.iconOn} size={variant === 'student' ? 22 : 28} color={selected ? palette.text : palette.textMuted} />
        {variant === 'student' && selected ? <AppText variant="micro" color={palette.text} numberOfLines={1} adjustsFontSizeToFit>{tab.label}</AppText> : null}
      </Pressable>
    );
  });
  return (
    <View style={{ height: 44 + bottomPadding, flexDirection: 'row', paddingBottom: bottomPadding, position: 'relative' }}>
      <LinearGradient
        pointerEvents="none"
        colors={themeMode === 'light' ? ['rgba(255,255,255,0)', 'rgba(255,255,255,0.85)', palette.ink, palette.ink] : ['rgba(0,0,0,0)', 'rgba(0,0,0,0.72)', palette.ink, palette.ink]}
        locations={[0, 0.48, 0.78, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: -64, right: 0, bottom: 0, left: 0 }}
      />
      {variant === 'student' ? <View style={{ flex: 1, flexDirection: 'row', marginHorizontal: 16, padding: 3, borderRadius: 28, backgroundColor: palette.surfaceRaised, borderWidth: 1, borderColor: palette.border }}>{items}</View> : items}
    </View>
  );
}
