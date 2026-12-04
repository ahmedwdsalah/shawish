import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { mode, palette } = useTheme();

  return (
    <View style={styles.screen}>
      <Image source={require('../../assets/brand/admissions-courtyard.png')} contentFit="cover" style={StyleSheet.absoluteFill} />
      {mode === 'light' ? <LinearGradient colors={['transparent', 'rgba(255,255,255,0.94)', '#FFFFFF']} locations={[0, 0.6, 1]} pointerEvents="none" style={styles.lightFade} /> : null}
      <View style={[styles.content, { paddingTop: insets.top + spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
        <AppText variant="heading" color="#FFFFFF" style={styles.wordmark}>{t('common.appName')}</AppText>
        <View style={styles.bottom}>
          <AppText variant="display" color={mode === 'light' ? palette.text : '#FFFFFF'}>{t('auth.entryTitle')}</AppText>
          <View style={styles.actions}>
            <Button label={t('auth.signUp')} onPress={() => router.push('/role-selection')} style={styles.button} fullWidth />
            <Button label={t('auth.signIn')} labelColor={mode === 'light' ? palette.text : '#FFFFFF'} variant="secondary" onPress={() => router.push('/role-selection')} style={[styles.button, { borderColor: mode === 'light' ? palette.borderStrong : '#FFFFFF' }]} fullWidth />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  lightFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '48%' },
  content: { flex: 1, justifyContent: 'space-between', paddingHorizontal: spacing['3xl'] },
  wordmark: { letterSpacing: 2 },
  bottom: { gap: spacing['3xl'] },
  actions: { gap: spacing.md },
  button: { height: 52 },
});
