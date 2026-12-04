import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Button, IconButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { demoAccounts } from '@/data/seed';
import { signInWithDemo } from '@/data/session';
import { useDb } from '@/data/store';
import { palette, radius, spacing } from '@/theme/tokens';

export default function RoleSelectionScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const users = useDb((state) => state.db.users);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Image source={require('../../assets/brand/admissions-courtyard.png')} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
          <View style={styles.back}>
            <IconButton icon="arrow-back" variant="surface" accessibilityLabel={t('common.back')}
              onPress={() => router.canGoBack() ? router.back() : router.replace('/welcome')} />
          </View>
        </View>
        <View style={styles.heading}>
          <AppText variant="display" align="center">{t('auth.chooseRole')}</AppText>
          <AppText tone="muted" align="center">{t('common.tagline')}</AppText>
        </View>
        <View style={styles.actions}>
          {demoAccounts.filter(account => users.some(user => user.id === account.userId)).map(account => (
            <Button key={account.userId} label={t('auth.continueAs', { role: t(`roles.${account.role}`) })}
              variant={account.role === 'student' ? 'primary' : 'tonal'} style={styles.action}
              onPress={() => { if (signInWithDemo(account.userId)) router.replace('/'); }} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ink },
  content: { flexGrow: 1, padding: spacing.xl, gap: spacing['3xl'], alignSelf: 'center', width: '100%', maxWidth: 560 },
  hero: { width: '100%', aspectRatio: 1.3, borderRadius: radius['2xl'], overflow: 'hidden' },
  back: { position: 'absolute', top: spacing.lg, start: spacing.lg },
  heading: { flexGrow: 1, justifyContent: 'center', gap: spacing.md },
  actions: { gap: spacing.md },
  action: { height: 50, borderRadius: radius.pill },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
