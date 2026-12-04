import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Reicon } from '@/components/ui/icon';
import { UniversityLogo } from '@/components/domain/cards';
import { universityCampusImages, UniversityCampusPhoto } from '@/components/domain/university-campus';
import { Button, IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { AppSheet } from '@/components/ui/sheet';
import { SearchBar } from '@/components/ui/form';
import { AppText } from '@/components/ui/text';
import { Chip } from '@/components/ui/surfaces';
import { useToggleSavedUniversity } from '@/data/mutations';
import { usePrograms, useSavedUniversities, useUniversities } from '@/data/queries';
import { useSession } from '@/data/store';
import type { DegreeLevel, Destination, StudyLanguage, University } from '@/domain/types';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

type DestinationFilter = 'all' | Destination;
type DegreeFilter = 'all' | DegreeLevel;
type LanguageFilter = 'all' | StudyLanguage;

const degrees: DegreeFilter[] = ['all', 'bachelor', 'master', 'foundation', 'associate', 'phd'];
const languages: LanguageFilter[] = ['all', 'english', 'turkish', 'arabic'];

function CampusFeature({
  university,
  saved,
  onOpen,
  onToggleSave,
}: {
  university: University;
  saved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { locale } = useLocale();
  const name = locale === 'ar' ? university.nameAr : university.name;

  return (
    <View style={styles.feature}>
      <View style={styles.featureImage}>
        <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={StyleSheet.absoluteFill}>
          <UniversityCampusPhoto logo={university.logo} style={StyleSheet.absoluteFill} accessibilityLabel={t('universities.campusPhoto', { name })} accessible={false} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={saved ? t('universities.unsave') : t('universities.save')}
          accessibilityState={{ selected: saved }}
          onPress={onToggleSave}
          hitSlop={8}
          style={({ pressed }) => [styles.photoSave, pressed && styles.pressed]}
        >
          <Reicon name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color="#FFFFFF" />
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={styles.featureDetails}>
        <AppText variant="bodyMedium" numberOfLines={1}>{name}</AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>{university.city} · {university.country}</AppText>
        <AppText variant="caption" tone="brand" numberOfLines={1}>{t('universities.tuitionFrom', { amount: formatNumber(university.tuitionFromUsd) })}</AppText>
      </Pressable>
    </View>
  );
}

function UniversityResult({
  university,
  saved,
  onOpen,
  onToggleSave,
}: {
  university: University;
  saved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { locale } = useLocale();
  const name = locale === 'ar' ? university.nameAr : university.name;

  return (
    <View style={styles.resultRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={({ pressed }) => [styles.resultMain, pressed && styles.pressed]}>
        <UniversityLogo logo={university.logo} size={48} radiusValue={radius.md} />
        <View style={styles.resultBody}>
          <AppText variant="bodyMedium" numberOfLines={1}>{name}</AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>{university.city} · {university.country}</AppText>
          <View style={styles.resultMeta}>
            <AppText variant="caption" tone="brand" numberOfLines={1}>{t('universities.tuitionFrom', { amount: formatNumber(university.tuitionFromUsd) })}</AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>{t('universities.programCount', { count: university.programCount })}</AppText>
          </View>
        </View>
        <Reicon name="chevron-forward" size={15} color={palette.textFaint} />
      </Pressable>
      <IconButton
        icon={saved ? 'bookmark' : 'bookmark-outline'}
        accessibilityLabel={saved ? t('universities.unsave') : t('universities.save')}
        onPress={onToggleSave}
        size={40}
        iconSize={19}
      />
    </View>
  );
}

export default function UniversitiesScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const studentId = useSession((state) => state.session?.studentId);
  const universities = useUniversities();
  const programs = usePrograms();
  const saved = useSavedUniversities();
  const toggleSaved = useToggleSavedUniversity();
  const [query, setQuery] = useState('');
  const [destination, setDestination] = useState<DestinationFilter>('all');
  const [degree, setDegree] = useState<DegreeFilter>('all');
  const [language, setLanguage] = useState<LanguageFilter>('all');
  const [draftDegree, setDraftDegree] = useState<DegreeFilter>('all');
  const [draftLanguage, setDraftLanguage] = useState<LanguageFilter>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const savedIds = useMemo(() => new Set((saved.data ?? []).map((university) => university.id)), [saved.data]);
  const filterList = (nextDegree: DegreeFilter, nextLanguage: LanguageFilter) => {
    const needle = query.trim().toLowerCase();
    const matchingProgramIds = new Set(
      (programs.data ?? [])
        .filter((program) => (nextDegree === 'all' || program.degree === nextDegree) && (nextLanguage === 'all' || program.language === nextLanguage))
        .filter((program) => !needle || program.name.toLowerCase().includes(needle) || program.nameAr.toLowerCase().includes(needle))
        .map((program) => program.universityId),
    );
    return (universities.data ?? []).filter((university) => {
      if (destination !== 'all' && university.destination !== destination) return false;
      const universityMatches = !needle ||
        university.name.toLowerCase().includes(needle) ||
        university.nameAr.includes(query.trim()) ||
        university.city.toLowerCase().includes(needle) ||
        university.country.toLowerCase().includes(needle);
      const programFiltersActive = nextDegree !== 'all' || nextLanguage !== 'all';
      if (programFiltersActive && !matchingProgramIds.has(university.id)) return false;
      if (needle && !universityMatches && !matchingProgramIds.has(university.id)) return false;
      return true;
    });
  };

  const data = useMemo(() => filterList(degree, language), [universities.data, programs.data, destination, degree, language, query]);
  const featured = useMemo(() => data.filter((university) => universityCampusImages(university.logo).length).slice(0, 3), [data]);
  const savedCount = saved.data?.length ?? 0;
  const loadingPrograms = Boolean(query.trim()) || degree !== 'all' || language !== 'all';

  const toggleSave = (university: University) => {
    if (!studentId) return;
    toggleSaved.mutate({ studentId, universityId: university.id });
  };

  const campusHeader = (
    <View>
      {featured.length ? (
        <View style={styles.campusSection}>
          <AppText variant="title" weight="bold">{t('universities.campusLife')}</AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featureRail}>
            {featured.map((university) => (
              <CampusFeature
                key={university.id}
                university={university}
                saved={savedIds.has(university.id)}
                onOpen={() => router.push(`/university/${university.id}`)}
                onToggleSave={() => toggleSave(university)}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
      <View style={styles.sectionTitle}>
        <AppText variant="heading">{t('universities.title')}</AppText>
        <AppText variant="caption" tone="muted">({data.length})</AppText>
      </View>
    </View>
  );

  const filteredPreview = filterList(draftDegree, draftLanguage).length;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.controls}>
        <View style={styles.searchRow}>
          <SearchBar value={query} onChangeText={setQuery} placeholder={t('universities.searchPlaceholder')} style={styles.search} />
          <IconButton icon="options-outline" accessibilityLabel={t('common.filters')} badge={(degree !== 'all' ? 1 : 0) + (language !== 'all' ? 1 : 0)} variant="surface" onPress={() => {
            setDraftDegree(degree);
            setDraftLanguage(language);
            setFiltersOpen(true);
          }} />
          <IconButton icon="bookmark-outline" accessibilityLabel={`${t('universities.savedTitle')} (${savedCount})`} variant="surface" badge={savedCount} onPress={() => router.push('/saved')} />
          {savedCount >= 2 ? <IconButton icon="git-compare-outline" accessibilityLabel={t('universities.compare')} variant="surface" onPress={() => router.push('/compare')} /> : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destinationRow}>
          <Chip label={t('common.all')} selected={destination === 'all'} onPress={() => setDestination('all')} />
          <Chip label={t('universities.destinations.turkiye')} selected={destination === 'turkiye'} onPress={() => setDestination('turkiye')} />
          <Chip label={t('universities.destinations.northern-cyprus')} selected={destination === 'northern-cyprus'} onPress={() => setDestination('northern-cyprus')} />
        </ScrollView>
      </View>

      <DataList
        data={data}
        keyExtractor={(item) => item.id}
        extraData={savedIds}
        query={{
          isLoading: universities.isLoading || (loadingPrograms && programs.isLoading),
          isError: universities.isError || (loadingPrograms && programs.isError) || saved.isError,
          refetch: () => Promise.all([universities.refetch(), programs.refetch(), saved.refetch()]),
        }}
        header={campusHeader}
        renderItem={({ item }) => (
          <UniversityResult
            university={item}
            saved={savedIds.has(item.id)}
            onOpen={() => router.push(`/university/${item.id}`)}
            onToggleSave={() => toggleSave(item)}
          />
        )}
        empty={destination === 'northern-cyprus' && !query.trim()
          ? {
              icon: 'map-outline',
              title: t('universities.emptyDestinationTitle'),
              body: t('universities.emptyDestinationBody'),
              actionLabel: t('messages.requestAppointment'),
              onAction: () => router.push('/help'),
            }
          : {
              icon: 'search-outline',
              title: t('universities.noResults'),
              body: t('universities.noResultsHint'),
              actionLabel: t('common.reset'),
              onAction: () => { setQuery(''); setDestination('all'); setDegree('all'); setLanguage('all'); },
            }}
        separator={0}
      />

      <AppSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)} title={t('common.filters')}>
        <View style={styles.filterGroup}>
          <AppText variant="bodyMedium">{t('universities.filterDegree')}</AppText>
          <View style={styles.filterOptions}>
            {degrees.map((value) => (
              <Chip key={value} label={value === 'all' ? t('common.all') : t(`degree.${value}`)} selected={draftDegree === value} onPress={() => setDraftDegree(value)} />
            ))}
          </View>
        </View>
        <View style={styles.filterGroup}>
          <AppText variant="bodyMedium">{t('universities.filterLanguage')}</AppText>
          <View style={styles.filterOptions}>
            {languages.map((value) => (
              <Chip key={value} label={value === 'all' ? t('common.all') : t(`studyLanguage.${value}`)} selected={draftLanguage === value} onPress={() => setDraftLanguage(value)} />
            ))}
          </View>
        </View>
        <View style={styles.filterActions}>
          <Button label={t('common.reset')} variant="secondary" onPress={() => {
            setDegree('all');
            setLanguage('all');
            setDraftDegree('all');
            setDraftLanguage('all');
            setDestination('all');
          }} style={styles.filterButton} />
          <Button label={t('universities.showResults', { count: filteredPreview })} loading={programs.isLoading} onPress={() => {
            setDegree(draftDegree);
            setLanguage(draftLanguage);
            setFiltersOpen(false);
          }} style={styles.filterButton} />
        </View>
      </AppSheet>
    </SafeAreaView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  controls: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  search: { flex: 1 },
  destinationRow: { gap: spacing.sm, paddingEnd: spacing.xl },
  campusSection: { gap: spacing.lg, marginBottom: spacing['3xl'], paddingTop: spacing.md },
  sectionTitle: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginBottom: spacing.xs },
  featureRail: { gap: spacing.lg, paddingEnd: spacing.xl },
  feature: { width: 264, gap: spacing.md },
  featureImage: { height: 270, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: palette.surfaceRaised },
  photoSave: { position: 'absolute', top: spacing.md, end: spacing.md, width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.overlay },
  featureDetails: { gap: spacing.xs, paddingHorizontal: spacing.xs },
  resultRow: { minHeight: 92, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border, paddingVertical: spacing.lg },
  resultMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  resultBody: { flex: 1, gap: 2 },
  resultMeta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm },
  filterGroup: { gap: spacing.md },
  filterOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  filterButton: { flex: 1 },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
