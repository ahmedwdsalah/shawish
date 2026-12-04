import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { Card, Chip, Divider } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import type { DegreeLevel } from '@/domain/types';
import { palette, spacing } from '@/theme/tokens';

export default function ProgramsConfigScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const [degree, setDegree] = useState<DegreeLevel | 'all'>('all');

  const grouped = useMemo(() => {
    if (!data) return [];
    return data.universities
      .map((university) => {
        const programs = data.programs.filter(
          (program) => program.universityId === university.id && (degree === 'all' || program.degree === degree),
        );
        return { university, programs };
      })
      .filter((row) => row.programs.length > 0);
  }, [data, degree]);

  if (!can('catalog.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.programs') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  const degrees: (DegreeLevel | 'all')[] = ['all', 'bachelor', 'master', 'foundation'];

  return (
    <>
      <Stack.Screen options={{ title: t('admin.programs') }} />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : (
        <ScrollScreen>
          <AppText variant="caption" tone="muted">{data?.programs.length ?? 0} · {t('admin.programsHint')}</AppText>
          <View style={styles.chips}>
            {degrees.map((entry) => (
              <Chip key={entry} label={entry === 'all' ? t('common.all') : t(`degree.${entry}`)} selected={degree === entry} onPress={() => setDegree(entry)} />
            ))}
          </View>
          <Card padded={false}>
            {grouped.map((row, index) => (
              <View key={row.university.id}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(`/university/${row.university.id}`)}
                  style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
                >
                  <UniversityLogo logo={row.university.logo} size={36} />
                  <View style={styles.body}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {row.university.name}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={2}>
                      {row.programs
                        .slice(0, 3)
                        .map((program) => program.name)
                        .join(' · ')}
                      {row.programs.length > 3 ? ' …' : ''}
                    </AppText>
                  </View>
                  <AppText variant="caption" tone="brand">
                    {row.programs.length}
                  </AppText>
                </Pressable>
              </View>
            ))}
          </Card>
          <AppText variant="caption" tone="faint">
            {t('universities.catalogNote')}
          </AppText>
        </ScrollScreen>
      )}
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  body: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
