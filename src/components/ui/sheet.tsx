import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppSheetIOS } from '@/components/ui/sheet-ios';
import { IconButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export interface AppSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  testID?: string;
  dismissible?: boolean;
}

export function AppSheet({ visible, onClose, title, subtitle, children, testID, dismissible = true }: AppSheetProps) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { direction } = useLocale();
  const isIOS = Platform.OS === 'ios';

  if (isIOS) {
    return (
      <AppSheetIOS visible={visible} onClose={onClose} title={title} subtitle={subtitle} testID={testID}>
        {children}
      </AppSheetIOS>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={!isIOS}
      presentationStyle={isIOS ? 'pageSheet' : 'overFullScreen'}
      statusBarTranslucent
      onRequestClose={dismissible ? onClose : undefined}
    >
      {visible ? <StatusBar style="light" /> : null}
      <View style={[styles.root, isIOS ? styles.rootIOS : styles.rootAndroid, { direction }]}>
        {!isIOS ? (
          <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={t('common.close')} onPress={dismissible ? onClose : undefined} />
        ) : null}
        <View style={[styles.panel, isIOS ? styles.panelIOS : styles.panelAndroid]}>
          {!isIOS ? <View style={styles.grabber} /> : null}
          {title ? (
            <View style={styles.header}>
              <View style={styles.headerText}>
                <AppText variant="heading" numberOfLines={2}>
                  {title}
                </AppText>
                {subtitle ? (
                  <AppText variant="caption" tone="muted">
                    {subtitle}
                  </AppText>
                ) : null}
              </View>
              {dismissible ? (
                <IconButton icon="close" accessibilityLabel={t('common.close')} onPress={onClose} variant="surface" size={32} iconSize={17} />
              ) : null}
            </View>
          ) : null}
          <KeyboardAwareScrollView
            testID={testID}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            bottomOffset={24}
            contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.xl }]}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </KeyboardAwareScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  root: { flex: 1 },
  rootIOS: { backgroundColor: palette.surface },
  rootAndroid: { backgroundColor: palette.overlay, justifyContent: 'flex-end' },
  panel: { flex: 1 },
  panelIOS: { backgroundColor: palette.surface },
  panelAndroid: {
    flex: 0,
    maxHeight: '92%',
    minHeight: 260,
    backgroundColor: palette.surface,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: palette.borderStrong,
    overflow: 'hidden',
  },
  grabber: { alignSelf: 'center', width: 38, height: 4, borderRadius: 2, backgroundColor: palette.borderStrong, marginTop: spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  headerText: { flex: 1, gap: 2 },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.lg },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
