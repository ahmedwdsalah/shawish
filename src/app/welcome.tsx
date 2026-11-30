import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { spacing } from '@/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={styles.screen}>
      <Image source={require('../../assets/brand/admissions-courtyard.png')} contentFit="cover" style={StyleSheet.absoluteFill} />
      <View style={[styles.content, { paddingTop: insets.top + spacing.xl, paddingBottom: Math.max(insets.bottom, spacing.xl) }]}>
        <AppText variant="heading" style={styles.wordmark}>SHAWISH</AppText>
        <View style={styles.bottom}>
          <AppText variant="display">{t('auth.entryTitle')}</AppText>
          <View style={styles.actions}>
            <Button label={t('auth.signUp')} onPress={() => router.push('/sign-up')} style={styles.button} fullWidth />
            <Button label={t('auth.signIn')} variant="secondary" onPress={() => router.push('/sign-in')} style={styles.button} fullWidth />
            <Button label={t('auth.demoTitle')} variant="ghost" onPress={() => router.push('/demo')} fullWidth />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  content: { flex: 1, justifyContent: 'space-between', paddingHorizontal: spacing['3xl'] },
  wordmark: { letterSpacing: 2 },
  bottom: { gap: spacing['3xl'] },
  actions: { gap: spacing.md },
  button: { height: 52 },
});
