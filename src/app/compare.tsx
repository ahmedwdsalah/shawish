import { Stack, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useSavedUniversities } from '@/data/queries';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function CompareScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { data, isLoading } = useSavedUniversities();
  const universities = (data ?? []).slice(0, 3);

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('universities.compareTitle') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={3} />
        </View>
      </>
    );
  }

  if (universities.length < 2) {
    return (
      <>
        <Stack.Screen options={{ title: t('universities.compareTitle') }} />
        <EmptyState
          icon="git-compare-outline"
          title={t('universities.compareNeed')}
          body={t('universities.compareHint')}
          actionLabel={t('universities.title')}
          onAction={() => router.push('/student/universities')}
        />
      </>
    );
  }

  const rows: { key: string; label: string; render: (index: number) => string }[] = [
    { key: 'city', label: t('universities.city'), render: (index) => universities[index].city },
    { key: 'country', label: t('universities.country'), render: (index) => universities[index].country },
    {
      key: 'tuition',
      label: t('universities.tuitionLabel'),
      render: (index) => `$${formatNumber(universities[index].tuitionFromUsd)}`,
    },
    { key: 'programs', label: t('universities.programs'), render: (index) => `${universities[index].programCount}` },
    {
      key: 'languages',
      label: t('universities.languages'),
      render: (index) => universities[index].studyLanguages.map((code) => t(`studyLanguage.${code}`)).join(', '),
    },
    { key: 'intakes', label: t('universities.intakes'), render: (index) => universities[index].intakes.join(', ') },
  ];

  return (
    <>
      <Stack.Screen options={{ title: t('universities.compareTitle') }} />
      <ScrollScreen>
        <AppText variant="caption" tone="faint">
          {t('universities.compareHint')}
        </AppText>
        <View style={styles.table}>
          <View style={styles.headerRow}>
            <View style={styles.labelColumn} />
            {universities.map((university) => (
              <View key={university.id} style={styles.headerCell}>
                <UniversityLogo logo={university.logo} size={44} />
                <AppText variant="caption" weight="semibold" align="center" numberOfLines={2}>
                  {locale === 'ar' ? university.nameAr : university.shortName}
                </AppText>
              </View>
            ))}
          </View>

          {rows.map((row) => (
            <View key={row.key} style={styles.row}>
              <View style={styles.labelColumn}>
                <AppText variant="caption" tone="muted" numberOfLines={2}>
                  {row.label}
                </AppText>
              </View>
              {universities.map((university, index) => (
                <View key={`${row.key}-${university.id}`} style={styles.cell}>
                  <AppText variant="caption" align="center" numberOfLines={4}>
                    {row.render(index)}
                  </AppText>
                </View>
              ))}
            </View>
          ))}
        </View>
        <AppText variant="caption" tone="faint" align="center">
          {t('universities.tuitionNote')}
        </AppText>
      </ScrollScreen>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.xl },
  table: { gap: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, paddingBottom: spacing.md },
  headerCell: { flex: 1, alignItems: 'center', gap: spacing.md },
  labelColumn: { width: 84, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md, borderRadius: radius.md, backgroundColor: palette.surface, paddingVertical: spacing.md, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xs },
});
