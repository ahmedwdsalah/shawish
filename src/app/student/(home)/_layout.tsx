import { useTheme } from '@/theme/use-theme';
import { Stack } from 'expo-router';
import { View } from 'react-native';

import { useLocale } from '@/i18n/use-locale';
import { palette } from '@/theme/tokens';

export default function StudentHomeStack() {
  const { palette } = useTheme();
  const { direction } = useLocale();
  return (
    <Stack
      screenLayout={({ children }) => <View style={{ flex: 1, direction }}>{children}</View>}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.ink },
        scrollEdgeEffects: { top: 'automatic', bottom: 'hidden', left: 'hidden', right: 'hidden' },
      }}
    />
  );
}
