import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { IconButton } from '@/components/ui/button';
import { ScrollScreen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { spacing } from '@/theme/tokens';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  onBack,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onBack?: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  return (
    <ScrollScreen contentStyle={[styles.content, { paddingTop: insets.top + spacing.md }]} bottomInset={false}>
      <IconButton icon="arrow-back" accessibilityLabel={t('common.back')} size={44} onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace('/welcome'))} />
      <View style={styles.heading}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? (
          <AppText variant="body" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.body}>{children}</View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing['3xl'], paddingHorizontal: spacing['3xl'] },
  heading: { gap: spacing.md },
  body: { gap: spacing.xl },
  footer: { gap: spacing.lg, marginTop: spacing.sm },
});
