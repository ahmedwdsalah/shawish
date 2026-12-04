import { makeStatusTone } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/text';
import { palette, radius, spacing, statusTone, type StatusTone } from '@/theme/tokens';

export function Card({
  children,
  style,
  padded = true,
  tone = 'default',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  tone?: 'default' | 'sunken' | 'raised';
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const backgroundColor = tone === 'sunken' ? palette.surfaceSunken : tone === 'raised' ? palette.surfaceRaised : palette.surface;
  return <View style={[styles.card, { backgroundColor, padding: padded ? spacing.xl : 0 }, style]}>{children}</View>;
}

export function Divider({ inset = 0, style }: { inset?: number; style?: StyleProp<ViewStyle> }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return <View style={[styles.divider, { marginStart: inset }, style]} />;
}

export function SectionHeader({
  title,
  meta,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  meta?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionTitleWrap}>
        <AppText variant="title">{title}</AppText>
        {meta ? (
          <AppText variant="caption" tone="faint">
            {meta}
          </AppText>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
          <AppText variant="label" tone="muted">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface ListRowProps {
  title: string;
  subtitle?: string;
  meta?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  destructive?: boolean;
}

export function ListRow({
  title,
  subtitle,
  meta,
  leading,
  trailing,
  onPress,
  showChevron = Boolean(onPress),
  style,
  accessibilityLabel,
  destructive,
}: ListRowProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const content = (
    <>
      {leading ? <View style={styles.rowLeading}>{leading}</View> : null}
      <View style={styles.rowBody}>
        <AppText variant="bodyMedium" numberOfLines={1} tone={destructive ? 'danger' : 'default'}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
        {meta ? (
          <AppText variant="caption" tone="faint" numberOfLines={1}>
            {meta}
          </AppText>
        ) : null}
      </View>
      {trailing ? <View style={styles.rowTrailing}>{trailing}</View> : null}
      {showChevron ? <Reicon name="chevron-forward" size={16} color={palette.textFaint} style={styles.chevron} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={[styles.row, style]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.05)' }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed, style]}
    >
      {content}
    </Pressable>
  );
}

export function StatusPill({ label, tone = 'neutral', size = 'md', dot = true }: { label: string; tone?: StatusTone; size?: 'sm' | 'md'; dot?: boolean }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const statusTone = makeStatusTone(palette);
  const resolved = statusTone[tone] ?? statusTone.neutral;
  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: resolved.bg,
          paddingVertical: size === 'sm' ? 3 : 4,
          paddingHorizontal: size === 'sm' ? 7 : 9,
        },
      ]}
    >
      {dot ? <View style={[styles.pillDot, { backgroundColor: resolved.fg }]} /> : null}
      <AppText variant={size === 'sm' ? 'micro' : 'caption'} weight="semibold" color={resolved.fg} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  count,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  count?: number;
  icon?: keyof typeof Reicon.glyphMap;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? palette.text : palette.surfaceRaised,
          borderColor: 'transparent',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {icon ? <Reicon name={icon} size={13} color={selected ? palette.textInverse : palette.textMuted} /> : null}
      <AppText variant="caption" weight="semibold" color={selected ? palette.textInverse : palette.textMuted}>
        {label}
      </AppText>
      {typeof count === 'number' ? (
        <AppText variant="micro" color={selected ? palette.textInverse : palette.textFaint}>
          {count}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const avatarTones = [
  ['#292929', '#FFFFFF'],
  ['#1F1F1F', '#B3B3B3'],
  ['#333333', '#E8E8E8'],
  ['#242424', '#C5C5C5'],
  ['#2A2A2A', '#D9D9D9'],
] as const;

export function Avatar({ firstName, lastName, size = 40, seed, square }: { firstName?: string; lastName?: string; size?: number; seed?: string; square?: boolean }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const key = seed ?? `${firstName ?? ''}${lastName ?? ''}`;
  const index = key.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarTones.length;
  const [background, color] = avatarTones[index];
  const label = `${(firstName ?? '').charAt(0)}${(lastName ?? '').charAt(0)}`.toUpperCase();
  return (
    <View
      accessible={false}
      style={[styles.avatar, { width: size, height: size, borderRadius: square ? radius.md : size / 2, backgroundColor: background }]}
    >
      <AppText variant={size >= 44 ? 'subheading' : 'caption'} weight="bold" color={color}>
        {label}
      </AppText>
    </View>
  );
}

export function ProgressBar({ value, height = 5, tone, track }: { value: number; height?: number; tone?: string; track?: string }) {
  const { palette } = useTheme();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track ?? palette.surfaceSunken, overflow: 'hidden' }}>
      <View style={{ width: `${clamped}%`, height, borderRadius: height, backgroundColor: tone ?? palette.brand }} />
    </View>
  );
}

export function KpiTile({
  label,
  value,
  hint,
  onPress,
  tone = 'default',
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  onPress?: () => void;
  tone?: 'default' | 'brand';
  icon?: keyof typeof Reicon.glyphMap;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const body = (
    <>
      <View style={styles.kpiTop}>
        <AppText variant="caption" tone="muted" numberOfLines={2} style={styles.kpiLabel}>
          {label}
        </AppText>
        {icon ? <Reicon name={icon} size={15} color={palette.textFaint} /> : null}
      </View>
      <AppText variant="title" weight="bold" color={palette.text}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="caption" tone="faint" numberOfLines={1}>
          {hint}
        </AppText>
      ) : null}
    </>
  );

  const style = [styles.kpi, tone === 'brand' && { backgroundColor: palette.surfaceRaised }];

  if (!onPress) return <View style={style}>{body}</View>;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress} style={({ pressed }) => [...style, pressed && { opacity: 0.8 }]}>
      {body}
    </Pressable>
  );
}

export function Tag({ label, icon }: { label: string; icon?: keyof typeof Reicon.glyphMap }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <View style={styles.tag}>
      {icon ? <Reicon name={icon} size={12} color={palette.textMuted} /> : null}
      <AppText variant="caption" tone="muted" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  card: { borderRadius: radius.md },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg, marginBottom: spacing.lg },
  sectionTitleWrap: { flex: 1, gap: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg, minHeight: 52 },
  rowPressed: { opacity: 0.62 },
  rowLeading: { justifyContent: 'center' },
  rowBody: { flex: 1, gap: 1 },
  rowTrailing: { alignItems: 'flex-end', justifyContent: 'center' },
  chevron: { marginStart: spacing.xs },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: radius.pill, alignSelf: 'flex-start', maxWidth: '100%' },
  pillDot: { width: 5, height: 5, borderRadius: 3 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  kpi: {
    flex: 1,
    minWidth: 0,
    gap: 2,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: palette.surface,
  },
  kpiTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  kpiLabel: { flex: 1 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.xs,
    backgroundColor: palette.surfaceRaised,
  },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
