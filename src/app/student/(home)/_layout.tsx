import { Stack } from 'expo-router';

import { palette } from '@/theme/tokens';

export default function StudentHomeStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.ink },
        scrollEdgeEffects: { top: 'automatic', bottom: 'hidden', left: 'hidden', right: 'hidden' },
      }}
    />
  );
}
