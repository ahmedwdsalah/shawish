import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/text';
import { useLocale } from '@/i18n/use-locale';
import { formatMonthYear, formatWeekday, monthGrid } from '@/lib/format';
import { palette, radius, spacing } from '@/theme/tokens';

export function MonthGrid({
  cursor,
  onChangeMonth,
  marked,
  selected,
  onSelect,
}: {
  cursor: Date;
  onChangeMonth: (next: Date) => void;
  marked: Set<string>;
  selected: Date;
  onSelect: (date: Date) => void;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { locale } = useLocale();
  const { t } = useTranslation();
  const grid = monthGrid(cursor, locale);
  const selectedKey = selected.toDateString();
  const backIcon = 'chevron-back';
  const forwardIcon = 'chevron-forward';

  const weekdays = (() => {
    const base = new Date();
    base.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(base);
      day.setDate(base.getDate() + index);
      return formatWeekday(day, locale);
    });
  })();

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('calendar.monthTitle')}
          onPress={() => onChangeMonth(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          style={styles.monthButton}
        >
          <Reicon name={backIcon} size={17} color={palette.text} />
        </Pressable>
        <AppText variant="subheading">{formatMonthYear(cursor, locale)}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('calendar.monthTitle')}
          onPress={() => onChangeMonth(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          style={styles.monthButton}
        >
          <Reicon name={forwardIcon} size={17} color={palette.text} />
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {weekdays.map((day, index) => (
          <AppText key={`${day}-${index}`} variant="micro" tone="faint" align="center" style={styles.weekCell}>
            {day}
          </AppText>
        ))}
      </View>
      <View style={styles.grid}>
        {grid.map((cell) => {
          const key = cell.date.toDateString();
          const isSelected = key === selectedKey;
          const isMarked = marked.has(key);
          return (
            <Pressable
              key={cell.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={cell.date.toDateString()}
              onPress={() => onSelect(cell.date)}
              style={styles.dayCell}
            >
              <View style={[styles.dayInner, isSelected && styles.daySelected]}>
                <AppText
                  variant="body"
                  color={isSelected ? palette.brandInk : cell.inMonth ? palette.text : palette.textFaint}
                  weight={isSelected ? 'semibold' : 'regular'}
                >
                  {cell.label}
                </AppText>
              </View>
              {isMarked && !isSelected ? <View style={styles.mark} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  wrap: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.surfaceRaised,
  },
  weekRow: { flexDirection: 'row', marginTop: spacing.xs },
  weekCell: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3, gap: 2 },
  dayInner: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: palette.brand },
  mark: { width: 4, height: 4, borderRadius: 2, backgroundColor: palette.brand },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
