import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { palette, radius, spacing } from '@/theme/tokens';

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  body,
  actionLabel,
  onAction,
  style,
  compact,
}: {
  icon?: keyof typeof Reicon.glyphMap;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <View style={[styles.state, compact && styles.stateCompact, style]}>
      <View style={styles.iconWrap}>
        <Reicon name={icon} size={22} color={palette.textMuted} />
      </View>
      <AppText variant="subheading" align="center">
        {title}
      </AppText>
      {body ? (
        <AppText variant="caption" tone="muted" align="center" style={styles.stateBody}>
          {body}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} variant="secondary" size="sm" style={styles.stateAction} /> : null}
    </View>
  );
}

export function ErrorState({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  return (
    <View style={styles.state}>
      <View style={[styles.iconWrap, { backgroundColor: palette.redWash }]}>
        <Reicon name="alert-circle-outline" size={22} color={palette.red} />
      </View>
      <AppText variant="subheading" align="center">
        {t('common.errorTitle')}
      </AppText>
      <AppText variant="caption" tone="muted" align="center" style={styles.stateBody}>
        {message ?? t('common.errorHint')}
      </AppText>
      {onRetry ? <Button label={t('common.retry')} onPress={onRetry} variant="secondary" size="sm" style={styles.stateAction} icon="refresh" /> : null}
    </View>
  );
}

export function Skeleton({
  height = 16,
  width = '100%',
  radiusValue = 6,
  style,
}: {
  height?: number;
  width?: number | `${number}%`;
  radiusValue?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useTheme();
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (reduced) {
      opacity.setValue(0.5);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.85, duration: 780, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 780, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, reduced]);

  return <Animated.View style={[{ height, width, borderRadius: radiusValue, backgroundColor: palette.surfaceRaised, opacity }, style]} />;
}

export function ListSkeleton({ rows = 4, showHeader = true }: { rows?: number; showHeader?: boolean }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <View style={styles.skeletonList}>
      {showHeader ? <Skeleton height={20} width="45%" /> : null}
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.skeletonRow}>
          <Skeleton height={42} width={42} radiusValue={21} />
          <View style={styles.skeletonBody}>
            <Skeleton height={13} width="70%" />
            <Skeleton height={11} width="45%" />
          </View>
        </View>
      ))}
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  state: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingVertical: spacing['5xl'], paddingHorizontal: spacing.xl },
  stateCompact: { paddingVertical: spacing['3xl'] },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  stateBody: { maxWidth: 290 },
  stateAction: { marginTop: spacing.sm },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: palette.redWash,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(240,87,75,0.3)',
  },
  inlineErrorText: { flex: 1 },
  skeletonList: { gap: spacing.xl, paddingVertical: spacing.md },
  skeletonRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  skeletonBody: { flex: 1, gap: spacing.md },
  statRow: { flexDirection: 'row', gap: spacing.lg },
  statCell: { flex: 1 },
  sectionLoading: { gap: spacing.md, paddingVertical: spacing.xl },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
