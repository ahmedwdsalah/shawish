import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/text';
import { palette, radius, spacing } from '@/theme/tokens';

export function BarList({
  items,
  tone,
  max,
}: {
  items: { key: string; label: string; value: number; tone?: string }[];
  tone?: string;
  max?: number;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const ceiling = Math.max(max ?? 0, ...items.map((item) => item.value), 1);
  return (
    <View style={styles.barList}>
      {items.map((item) => (
        <View key={item.key} style={styles.barRow}>
          <View style={styles.barHeader}>
            <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.barLabel}>
              {item.label}
            </AppText>
            <AppText variant="caption" weight="semibold">
              {item.value}
            </AppText>
          </View>
          <View style={styles.barTrack}>
            <View
              style={{
                width: `${Math.max(2, Math.round((item.value / ceiling) * 100))}%`,
                height: 6,
                borderRadius: 3,
                backgroundColor: item.tone ?? tone ?? palette.brand,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export function RingStat({
  value,
  label,
  caption,
  size = 96,
  tone,
}: {
  value: number;
  label: string;
  caption?: string;
  size?: number;
  tone?: string;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const stroke = 8;
  const radiusValue = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radiusValue;
  const clamped = Math.max(0, Math.min(100, value));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <View style={styles.ringWrap}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radiusValue} stroke={palette.surfaceSunken} strokeWidth={stroke} fill="transparent" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusValue}
          stroke={tone ?? palette.brand}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          fill="transparent"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.ringCenter}>
        <AppText variant="heading" weight="bold">
          {label}
        </AppText>
        {caption ? (
          <AppText variant="micro" tone="faint" align="center">
            {caption}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

export function SplitBar({ segments }: { segments: { key: string; label: string; value: number; tone: string }[] }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const total = Math.max(
    segments.reduce((acc, segment) => acc + segment.value, 0),
    1,
  );
  return (
    <View style={styles.splitWrap}>
      <View style={styles.splitTrack}>
        {segments.map((segment) => (
          <View
            key={segment.key}
            style={{ flex: Math.max(segment.value / total, 0.001), backgroundColor: segment.tone, height: 8 }}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {segments.map((segment) => (
          <View key={segment.key} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: segment.tone }]} />
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {segment.label}
            </AppText>
            <AppText variant="caption" tone="faint">
              {segment.value}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  barList: { gap: spacing.lg },
  barRow: { gap: 5 },
  barHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  barLabel: { flex: 1 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: palette.surfaceSunken, overflow: 'hidden' },
  ringWrap: { alignItems: 'center', justifyContent: 'center' },
  ringCenter: { position: 'absolute', alignItems: 'center', paddingHorizontal: 6 },
  splitWrap: { gap: spacing.lg },
  splitTrack: { flexDirection: 'row', height: 8, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: palette.surfaceSunken },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '48%' },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
