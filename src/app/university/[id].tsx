import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { Button, IconButton } from '@/components/ui/button';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen, StickyFooter } from '@/components/ui/screen';
import { Card, Chip, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleSavedUniversity } from '@/data/mutations';
import { useConfig, useSavedUniversities, useUniversity } from '@/data/queries';
import { useSession } from '@/data/store';
import type { DegreeLevel } from '@/domain/types';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

const degrees: (DegreeLevel | 'all')[] = ['all', 'bachelor', 'master', 'foundation', 'associate', 'phd'];

export default function UniversityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch } = useUniversity(id);
  const { data: saved } = useSavedUniversities();
  const { data: config } = useConfig();
  const toggleSaved = useToggleSavedUniversity();
  const [degree, setDegree] = useState<DegreeLevel | 'all'>('all');

  const isSaved = Boolean(saved?.some((entry) => entry.id === id));
  const programs = useMemo(() => (data?.programs ?? []).filter((program) => degree === 'all' || program.degree === degree), [data, degree]);
  const name = data ? (locale === 'ar' ? data.university.nameAr : data.university.name) : '';

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('universities.title') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('universities.title') }} />
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      </>
    );
  }

  const university = data.university;
  const requirements = (config?.requirements ?? []).filter((requirement) => requirement.active && requirement.required);

  return (
    <>
      <Stack.Screen
        options={{
          title: university.shortName,
          headerRight: () => (
            <IconButton
              icon={isSaved ? 'bookmark' : 'bookmark-outline'}
              accessibilityLabel={isSaved ? t('universities.unsave') : t('universities.save')}
              onPress={() => {
                if (!studentId) return;
                toggleSaved.mutate({ studentId, universityId: university.id });
                toast.show(isSaved ? t('universities.unsave') : t('universities.saved'));
              }}
            />
          ),
        }}
      />
      <View style={styles.root}>
        <ScrollScreen bottomInset={false}>
          <Card style={styles.hero}>
            <UniversityLogo logo={university.logo} size={64} radiusValue={radius.lg} />
            <View style={styles.heroBody}>
              <AppText variant="heading" numberOfLines={2}>
                {name}
              </AppText>
              <AppText variant="caption" tone="muted">
                {university.city} · {university.country}
              </AppText>
              <View style={styles.tags}>
                {university.studyLanguages.map((code) => (
                  <Chip key={code} label={t(`studyLanguage.${code}`)} />
                ))}
              </View>
            </View>
          </Card>

          <View style={styles.statRow}>
            <Card style={styles.stat}>
              <AppText variant="micro" tone="faint">
                {t('universities.tuitionLabel').toUpperCase()}
              </AppText>
              <AppText variant="subheading" tone="brand">
                {formatNumber(university.tuitionFromUsd)} USD
              </AppText>
              <AppText variant="caption" tone="faint">
                {t('universities.tuitionNote')}
              </AppText>
            </Card>
            <Card style={styles.stat}>
              <AppText variant="micro" tone="faint">
                {t('universities.programs').toUpperCase()}
              </AppText>
              <AppText variant="subheading">{university.programCount}</AppText>
              <AppText variant="caption" tone="faint">
                {university.intakes.join(' · ')}
              </AppText>
            </Card>
          </View>

          <AppText variant="body" tone="muted">
            {locale === 'ar' ? university.summaryAr : university.summary}
          </AppText>

          <View>
            <SectionHeader title={t('universities.programs')} meta={`${programs.length}`} />
            <View style={styles.chips}>
              {degrees.map((entry) => (
                <Chip
                  key={entry}
                  label={entry === 'all' ? t('common.all') : t(`degree.${entry}`)}
                  selected={degree === entry}
                  onPress={() => setDegree(entry)}
                />
              ))}
            </View>
            <Card padded={false} style={styles.programCard}>
              {programs.length ? (
                programs.map((program, index) => (
                  <View key={program.id}>
                    {index > 0 ? <View style={styles.divider} /> : null}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={locale === 'ar' ? program.nameAr : program.name}
                      onPress={() => router.push(`/application/new?universityId=${university.id}&programId=${program.id}`)}
                      style={({ pressed }) => [styles.programRow, pressed && { opacity: 0.7 }]}
                    >
                      <View style={styles.programBody}>
                        <AppText variant="bodyMedium" numberOfLines={2}>
                          {locale === 'ar' ? program.nameAr : program.name}
                        </AppText>
                        <AppText variant="caption" tone="faint" numberOfLines={1}>
                          {locale === 'ar' ? program.facultyAr : program.faculty}
                        </AppText>
                        <AppText variant="caption" tone="muted">
                          {t(`degree.${program.degree}`)} · {t('universities.years', { count: program.durationYears }).replace(/ /g, '\u00a0')} · {t(`studyLanguage.${program.language}`)}
                        </AppText>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={palette.textFaint} />
                    </Pressable>
                  </View>
                ))
              ) : (
                <View style={styles.emptyRow}>
                  <AppText variant="caption" tone="muted">
                    {t('universities.programEmpty')}
                  </AppText>
                </View>
              )}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('universities.requirements')} meta={t('universities.requirementsNote')} />
            <Card padded={false}>
              {requirements.map((requirement, index) => (
                <View key={requirement.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.requirementRow}>
                    <Ionicons name="checkmark-circle-outline" size={16} color={palette.textMuted} />
                    <View style={styles.programBody}>
                      <AppText variant="bodyMedium">{t(requirement.labelKey)}</AppText>
                      {requirement.descriptionKey ? (
                        <AppText variant="caption" tone="faint">
                          {t(requirement.descriptionKey)}
                        </AppText>
                      ) : null}
                    </View>
                  </View>
                </View>
              ))}
            </Card>
          </View>

          <AppText variant="caption" tone="faint" align="center">
            {t('universities.catalogNote')}
          </AppText>
        </ScrollScreen>

        <StickyFooter>
          <View style={styles.footerRow}>
            <Button
              label={isSaved ? t('universities.saved') : t('universities.save')}
              variant="secondary"
              icon={isSaved ? 'bookmark' : 'bookmark-outline'}
              onPress={() => {
                if (!studentId) return;
                toggleSaved.mutate({ studentId, universityId: university.id });
              }}
              style={styles.footerButton}
            />
            <Button
              label={t('universities.apply')}
              disabled={!studentId}
              onPress={() => router.push(`/application/new?universityId=${university.id}`)}
              style={styles.footerButton}
            />
          </View>
        </StickyFooter>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ink },
  pad: { padding: spacing.xl },
  hero: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  heroBody: { flex: 1, gap: spacing.sm },
  tags: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  statRow: { flexDirection: 'row', gap: spacing.lg },
  stat: { flex: 1, gap: 3 },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap', marginBottom: spacing.lg },
  programCard: { paddingHorizontal: 0 },
  programRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  programBody: { flex: 1, gap: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  emptyRow: { padding: spacing.xl },
  requirementRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  footerRow: { flexDirection: 'row', gap: spacing.lg },
  footerButton: { flex: 1 },
});
