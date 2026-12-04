import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useRouter } from 'expo-router';
import { RefreshControl, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { IconButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useNotifications } from '@/data/queries';
import { useLocale } from '@/i18n/use-locale';
import { layout, palette, spacing } from '@/theme/tokens';

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { direction } = useLocale();
  return <View style={[styles.screen, { direction }, style]}>{children}</View>;
}

export interface TabHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  large?: boolean;
}

export function TabHeader({ title, subtitle, right, large = true }: TabHeaderProps) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { data: notifications } = useNotifications();
  const unread = notifications?.filter((n) => !n.read).length ?? 0;

  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <AppText variant={large ? 'display' : 'title'} numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.headerActions}>
        {right}
        <IconButton
          icon="notifications-outline"
          accessibilityLabel={t('nav.notifications')}
          badge={unread}
          onPress={() => router.push('/notifications')}
        />
        <IconButton icon="menu" accessibilityLabel={t('nav.settings')} onPress={() => router.push('/settings')} />
      </View>
    </View>
  );
}

export function TabScreen({
  title,
  subtitle,
  children,
  headerRight,
  style,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <TabHeader title={title} subtitle={subtitle} right={headerRight} />
      <View style={[styles.content, style]}>{children}</View>
    </SafeAreaView>
  );
}

export function ScrollScreen({
  children,
  refreshControl,
  contentStyle,
  bottomInset = true,
  bottomOffset = 72,
}: {
  children: React.ReactNode;
  refreshControl?: React.ReactElement<RefreshControl>;
  contentStyle?: StyleProp<ViewStyle>;
  bottomInset?: boolean;
  bottomOffset?: number;
}) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const insets = useSafeAreaInsets();
  const { direction } = useLocale();
  const paddingBottom = bottomInset ? insets.bottom + layout.tabBarClearance : spacing['4xl'];

  return (
    <KeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
      bottomOffset={bottomOffset}
      contentContainerStyle={[styles.scrollContent, { paddingBottom, direction }, contentStyle]}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}

export function StickyFooter({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const insets = useSafeAreaInsets();
  return (
    <KeyboardStickyView offset={{ closed: 0, opened: 0 }}>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.lg) }, style]}>{children}</View>
    </KeyboardStickyView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ink },
  safe: { flex: 1, backgroundColor: palette.ink },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  headerText: { flex: 1, gap: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.xl, paddingTop: spacing.xs, gap: spacing.xl },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'transparent',
    backgroundColor: palette.ink,
  },
  cardList: { gap: spacing.lg },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
