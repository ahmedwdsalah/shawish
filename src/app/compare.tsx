import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import { UniversityLogo } from '@/components/domain/cards';
import { universityCampusImages, UniversityCampusPhoto } from '@/components/domain/university-campus';
import { IconButton } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { AppText } from '@/components/ui/text';
import { Chip } from '@/components/ui/surfaces';
import { useSavedUniversities } from '@/data/queries';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function CompareScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { data, isLoading, isError, refetch } = useSavedUniversities();
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);
  const savedUniversities = data ?? [];
  const universities = selectedIds === null ? savedUniversities.slice(0, 3) : savedUniversities.filter((university) => selectedIds.includes(university.id)).slice(0, 3);
  const back = () => router.canGoBack() ? router.back() : router.replace('/saved');

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ListSkeleton rows={4} /></View>
        </SafeAreaView>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
        </SafeAreaView>
      </>
    );
  }

  if (savedUniversities.length < 2) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}>
            <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
            <AppText variant="heading" style={styles.heading}>{t('universities.compareTitle')}</AppText>
          </View>
          <EmptyState icon="git-compare-outline" title={t('universities.compareNeed')} body={t('universities.compareHint')} actionLabel={t('universities.title')} onAction={() => router.push('/student/universities')} />
        </SafeAreaView>
      </>
    );
  }

  const rows: { key: string; label: string; render: (index: number) => string }[] = [
    { key: 'city', label: t('universities.city'), render: (index) => universities[index].city },
    { key: 'country', label: t('universities.country'), render: (index) => universities[index].country },
    { key: 'tuition', label: t('universities.tuitionLabel'), render: (index) => formatNumber(universities[index].tuitionFromUsd) },
    { key: 'programs', label: t('universities.programs'), render: (index) => t('universities.programCount', { count: universities[index].programCount }) },
    { key: 'languages', label: t('universities.languages'), render: (index) => universities[index].studyLanguages.map((code) => t(`studyLanguage.${code}`)).join(' · ') },
    { key: 'intakes', label: t('universities.intakes'), render: (index) => universities[index].intakes.join(' · ') },
  ];

  const groups = [
    { title: t('universities.compareLocation'), rows: rows.slice(0, 2) },
    { title: t('universities.compareCost'), rows: rows.slice(2, 3) },
    { title: t('universities.compareStudy'), rows: rows.slice(3) },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
          <AppText variant="heading" style={styles.heading}>{t('universities.compareTitle')}</AppText>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selection}>
            {savedUniversities.map((university) => {
              const selected = universities.some((entry) => entry.id === university.id);
              return <Chip key={university.id} label={locale === 'ar' ? university.nameAr : university.shortName} selected={selected} onPress={() => {
                const current = universities.map((entry) => entry.id);
                setSelectedIds(selected ? current.filter((id) => id !== university.id) : [...current.slice(-2), university.id]);
              }} />;
            })}
          </ScrollView>
          {universities.length < 2 ? <AppText variant="body" tone="muted">{t('universities.compareNeed')}</AppText> : <>
          <View style={styles.columnHeader}>
            {universities.map((university) => (
              <Pressable key={university.id} accessibilityRole="button" accessibilityLabel={locale === 'ar' ? university.nameAr : university.name} onPress={() => router.push(`/university/${university.id}`)} style={styles.headerCell}>
                {universityCampusImages(university.logo).length ? (
                  <UniversityCampusPhoto logo={university.logo} style={styles.headerPhoto} accessible={false} accessibilityLabel={locale === 'ar' ? university.nameAr : university.name} />
                ) : <UniversityLogo logo={university.logo} size={58} radiusValue={radius.md} />}
                <AppText variant="caption" weight="semibold" align="center" numberOfLines={2}>{locale === 'ar' ? university.nameAr : university.shortName}</AppText>
              </Pressable>
            ))}
          </View>

          {groups.map((group) => (
            <View key={group.title} style={styles.group}>
              <AppText variant="heading">{group.title}</AppText>
              {group.rows.map((row) => (
                <View key={row.key} style={styles.compareRow}>
                  <AppText variant="caption" tone="muted">{row.label}{row.key === 'tuition' ? ` · ${t('universities.compareTuitionUnit')}` : ''}</AppText>
                  <View style={styles.valuesRow}>
                    {universities.map((university, index) => (
                      <View key={`${row.key}-${university.id}`} style={styles.valueCell}>
                        <AppText variant={row.key === 'tuition' ? 'bodyMedium' : 'caption'} tone={row.key === 'tuition' ? 'brand' : 'default'} align="center" numberOfLines={3}>
                          {row.render(index)}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
          </>}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  heading: { flex: 1 },
  pad: { padding: spacing.xl },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing['4xl'], gap: spacing['3xl'] },
  selection: { gap: spacing.sm },
  columnHeader: { flexDirection: 'row', gap: spacing.sm },
  headerCell: { flex: 1, alignItems: 'center', gap: spacing.md },
  headerPhoto: { width: '100%', height: 72, borderRadius: radius.md, backgroundColor: palette.surfaceRaised },
  group: { gap: spacing.md },
  compareRow: { gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, paddingTop: spacing.md },
  valuesRow: { flexDirection: 'row', gap: spacing.sm },
  valueCell: { flex: 1, minHeight: 34, justifyContent: 'center', paddingHorizontal: spacing.xxs },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
