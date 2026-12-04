import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { universityCampusImages, UniversityCampusPhoto } from '@/components/domain/university-campus';
import { Button, IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { StickyFooter } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleSavedUniversity } from '@/data/mutations';
import { useConfig, useSavedUniversities, useUniversity } from '@/data/queries';
import { useSession } from '@/data/store';
import type { DegreeLevel, Program } from '@/domain/types';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

const degrees: (DegreeLevel | 'all')[] = ['all', 'bachelor', 'master', 'foundation', 'associate', 'phd'];

export default function UniversityDetailScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const toast = useToast();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch } = useUniversity(id);
  const { data: saved, isLoading: isSavedLoading, isError: isSavedError } = useSavedUniversities();
  const { data: config } = useConfig();
  const toggleSaved = useToggleSavedUniversity();
  const [degree, setDegree] = useState<DegreeLevel | 'all'>('all');
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [photosOpen, setPhotosOpen] = useState(false);

  const isSaved = Boolean(saved?.some((entry) => entry.id === id));
  const programs = useMemo(() => (data?.programs ?? []).filter((program) => degree === 'all' || program.degree === degree), [data, degree]);
  const selectedProgram = data?.programs.find((program) => program.id === selectedProgramId);
  const selectedRequirements = config?.requirements.filter((requirement) =>
    requirement.active && requirement.required && selectedProgram?.degree && requirement.appliesTo.includes(selectedProgram.degree),
  ) ?? [];
  const name = data ? (locale === 'ar' ? data.university.nameAr : data.university.name) : '';
  const back = () => router.canGoBack() ? router.back() : router.replace('/');

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.loadingTop}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ListSkeleton rows={5} /></View>
        </SafeAreaView>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.loadingTop}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
        </SafeAreaView>
      </>
    );
  }

  const university = data.university;
  const images = universityCampusImages(university.logo);
  const isPanorama = university.logo === 'medipol';
  const openApplication = (program?: Program) => router.push(`/application/new?universityId=${university.id}${program ? `&programId=${program.id}` : ''}`);
  const saveUniversity = () => {
    if (!studentId || isSavedLoading || isSavedError) return;
    toggleSaved.mutate({ studentId, universityId: university.id }, {
      onSuccess: () => toast.show(isSaved ? t('universities.unsave') : t('universities.saved')),
    });
  };

  const listHeader = (
    <View>
      <View style={[styles.hero, isPanorama && styles.heroPanorama, { height: (studentId ? 320 : isPanorama ? 100 : 254) + insets.top }]}>
        {images.length ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('universities.viewPhotos', { count: images.length })} onPress={() => setPhotosOpen(true)} style={StyleSheet.absoluteFill}>
            <UniversityCampusPhoto logo={university.logo} style={StyleSheet.absoluteFill} accessibilityLabel={t('universities.campusPhoto', { name })} accessible={false} />
          </Pressable>
        ) : (
          <View style={styles.heroFallback}>
            <UniversityLogo logo={university.logo} size={88} radiusValue={radius.lg} />
          </View>
        )}
        <LinearGradient pointerEvents="none" colors={themeMode === 'light' ? ['rgba(255,255,255,0.65)', 'transparent'] : ['rgba(0,0,0,0.55)', 'transparent']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + spacing.xl }} />
        {studentId ? <>
          <LinearGradient pointerEvents="none" colors={['transparent', 'rgba(0,0,0,0.88)']} style={styles.heroShade} />
          <View pointerEvents="none" style={styles.heroIdentity}>
            <AppText variant="caption" color="#DAE4DE">{university.city} · {university.country}</AppText>
            <AppText variant="display" color="#FFFFFF" numberOfLines={2} style={[styles.heroTitle, locale !== 'ar' && { letterSpacing: -0.5 }]}>{name}</AppText>
          </View>
        </> : null}
        <View style={[styles.heroActions, { top: insets.top + spacing.md }]}>
          <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
          <View style={styles.heroActionEnd}>
            {images.length > 1 ? <Button label={t('universities.viewPhotos', { count: images.length })} size="sm" variant="tonal" icon="image-outline" onPress={() => setPhotosOpen(true)} /> : null}
            {studentId && !isSavedError ? (
              <IconButton
                icon={isSaved ? 'bookmark' : 'bookmark-outline'}
                accessibilityLabel={isSaved ? t('universities.unsave') : t('universities.save')}
                onPress={saveUniversity}
                disabled={isSavedLoading || toggleSaved.isPending}
                variant="surface"
              />
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.details}>
        {!studentId ? <>
          <AppText variant="title" weight="bold">{name}</AppText>
          <AppText variant="caption" tone="muted">{university.city} · {university.country}</AppText>
        </> : null}
        <View style={styles.facts}>
          <View style={styles.fact}>
            <AppText variant="subheading" weight="bold" tone="brand">{formatNumber(university.tuitionFromUsd)} USD</AppText>
            <AppText variant="caption" tone="muted">{t('universities.tuitionLabel')}</AppText>
          </View>
          <View style={styles.factDivider} />
          <View style={styles.fact}>
            <AppText variant="subheading" weight="bold">{university.programCount}</AppText>
            <AppText variant="caption" tone="muted">{t('universities.programs')}</AppText>
          </View>
          <View style={styles.factDivider} />
          <View style={styles.fact}>
            <AppText variant="subheading" weight="bold">{university.intakes.length}</AppText>
            <AppText variant="caption" tone="muted">{t('universities.intakes')}</AppText>
          </View>
        </View>
        <View style={styles.languages}>
          {university.studyLanguages.map((code) => <Chip key={code} label={t(`studyLanguage.${code}`)} />)}
        </View>
        <View style={styles.about}>
          <AppText variant="heading">{t('universities.about')}</AppText>
          <AppText variant="body" tone="muted" numberOfLines={4}>{locale === 'ar' ? university.summaryAr : university.summary}</AppText>
          <AppText variant="caption" tone="faint">{t('universities.tuitionNote')}</AppText>
        </View>
        <View style={styles.programHeading}>
          <AppText variant="heading">{t('universities.programs')}</AppText>
          <AppText variant="caption" tone="muted">{programs.length}</AppText>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.degreeRail}>
          {degrees.map((entry) => (
            <Chip key={entry} label={entry === 'all' ? t('common.all') : t(`degree.${entry}`)} selected={degree === entry} onPress={() => setDegree(entry)} />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.safe}>
        <DataList
          data={programs}
          keyExtractor={(program) => program.id}
          query={{ isLoading: false, isError: false, refetch }}
          header={listHeader}
          contentStyle={styles.listContent}
          separator={0}
          empty={{ icon: 'search-outline', title: t('universities.programEmpty') }}
          renderItem={({ item, index }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={locale === 'ar' ? item.nameAr : item.name}
              onPress={() => setSelectedProgramId(item.id)}
              style={({ pressed }) => [styles.programRow, index > 0 && styles.programDivider, pressed && styles.pressed]}
            >
              <View style={styles.programText}>
                <AppText variant="bodyMedium" numberOfLines={2}>{locale === 'ar' ? item.nameAr : item.name}</AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>
                  {t(`degree.${item.degree}`)} · {t('universities.years', { count: item.durationYears })} · {t(`studyLanguage.${item.language}`)}
                </AppText>
              </View>
              <AppText variant="label" tone="brand" numberOfLines={1}>{formatNumber(item.tuitionFromUsd)} USD</AppText>
            </Pressable>
          )}
        />
        <StickyFooter style={styles.sticky}>
          <Button label={t('universities.apply')} disabled={!studentId} onPress={() => openApplication()} fullWidth />
        </StickyFooter>
      </View>

      <AppSheet visible={photosOpen} onClose={() => setPhotosOpen(false)} title={t('universities.campusLife')}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
          {images.map((_, index) => (
            <View key={`${university.id}-photo-${index}`} style={{ width: dimensions.width - spacing.xl * 2 }}>
              <UniversityCampusPhoto
                logo={university.logo}
                index={index}
                accessibilityLabel={t('universities.campusPhoto', { name })}
                style={styles.galleryImage}
              />
            </View>
          ))}
        </ScrollView>
        <AppText variant="caption" tone="muted">{name} · {university.city}</AppText>
      </AppSheet>

      <AppSheet
        visible={Boolean(selectedProgram)}
        onClose={() => setSelectedProgramId(null)}
        title={selectedProgram ? (locale === 'ar' ? selectedProgram.nameAr : selectedProgram.name) : undefined}
      >
        {selectedProgram ? (
          <View style={styles.programDetails}>
            <AppText variant="bodyMedium">{locale === 'ar' ? selectedProgram.facultyAr : selectedProgram.faculty}</AppText>
            <View style={styles.programFacts}>
              <View style={styles.programFact}>
                <AppText variant="caption" tone="muted">{t('universities.degree')}</AppText>
                <AppText variant="bodyMedium">{t(`degree.${selectedProgram.degree}`)}</AppText>
              </View>
              <View style={styles.programFact}>
                <AppText variant="caption" tone="muted">{t('universities.duration')}</AppText>
                <AppText variant="bodyMedium">{t('universities.years', { count: selectedProgram.durationYears })}</AppText>
              </View>
              <View style={styles.programFact}>
                <AppText variant="caption" tone="muted">{t('universities.language')}</AppText>
                <AppText variant="bodyMedium">{t(`studyLanguage.${selectedProgram.language}`)}</AppText>
              </View>
              <View style={styles.programFact}>
                <AppText variant="caption" tone="muted">{t('universities.tuitionLabel')}</AppText>
                <AppText variant="bodyMedium" tone="brand">{formatNumber(selectedProgram.tuitionFromUsd)} USD / year</AppText>
              </View>
            </View>
            <View style={styles.programFact}>
              <AppText variant="caption" tone="muted">{t('universities.intakes')}</AppText>
              <AppText variant="bodyMedium">{selectedProgram.intakes.join(' · ')}</AppText>
            </View>
            {selectedRequirements.length ? (
              <View style={styles.requiredList}>
                <AppText variant="heading">{t('documents.required')}</AppText>
                {selectedRequirements.map((requirement) => (
                  <View key={requirement.id} style={styles.requirementRow}>
                    <AppText variant="body" numberOfLines={1}>{t(requirement.labelKey)}</AppText>
                    <AppText variant="caption" tone="muted">{t('common.required')}</AppText>
                  </View>
                ))}
              </View>
            ) : null}
            <Button label={t('universities.apply')} disabled={!studentId} onPress={() => openApplication(selectedProgram)} fullWidth />
          </View>
        ) : null}
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  loadingTop: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  pad: { padding: spacing.xl },
  hero: { height: 254, overflow: 'hidden', backgroundColor: palette.surfaceRaised },
  heroPanorama: { height: 100 },
  heroShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 },
  heroIdentity: { position: 'absolute', left: spacing.xl, right: spacing.xl, bottom: spacing.xl, gap: spacing.sm },
  heroTitle: { fontSize: 30, lineHeight: 36 },
  heroFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroActions: { position: 'absolute', top: spacing.md, left: spacing.xl, right: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroActionEnd: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  details: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.md },
  facts: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md, paddingVertical: spacing.md },
  fact: { flex: 1, gap: 2 },
  factDivider: { width: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginVertical: spacing.xs },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  about: { gap: spacing.md, paddingTop: spacing.md },
  programHeading: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, paddingTop: spacing.md },
  degreeRail: { gap: spacing.sm, paddingBottom: spacing.md },
  listContent: { paddingHorizontal: 0 },
  programRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  programDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  programText: { flex: 1, gap: spacing.xs },
  sticky: { paddingTop: spacing.md },
  gallery: { gap: spacing.md, paddingEnd: spacing.xl },
  galleryImage: { width: '100%', height: 240, borderRadius: radius.lg, backgroundColor: palette.surfaceRaised },
  programDetails: { gap: spacing.lg },
  programFacts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl },
  programFact: { gap: spacing.xs, minWidth: '40%' },
  requiredList: { gap: spacing.md },
  requirementRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border, paddingVertical: spacing.sm },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
