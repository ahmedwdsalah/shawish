import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Reicon } from '@/components/ui/icon';
import { UniversityLogo } from '@/components/domain/cards';
import { useWorkflow } from '@/components/domain/status';
import { IconButton } from '@/components/ui/button';
import { Chip } from '@/components/ui/surfaces';
import { DataList } from '@/components/ui/data-list';
import { AppText } from '@/components/ui/text';
import { useApplications } from '@/data/queries';
import { useSession } from '@/data/store';
import type { ApplicationSummary } from '@/data/repository';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

function ApplicationJourney({ item, onOpen, onDocuments, isLast }: { item: ApplicationSummary; onOpen: () => void; onDocuments: () => void; isLast: boolean }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { locale } = useLocale();
  const workflow = useWorkflow();
  const status = item.application.status;
  const terminal = workflow.isTerminal(status);
  const missing = item.application.missingRequirementIds.length;
  const universityName = locale === 'ar' ? item.university.nameAr : item.university.name;
  const stages = workflow.activeStatuses.filter((entry) => !entry.isTerminal);
  const currentIndex = stages.findIndex((entry) => entry.key === status);
  const visibleStages = currentIndex < 0 ? [] : stages.slice(Math.max(0, currentIndex - 1), Math.min(stages.length, currentIndex + 2));

  return (
    <View style={styles.journey}>
      <View style={styles.spine}>
        <View style={[styles.spineDot, { borderColor: terminal ? palette.textFaint : palette.brand }]} />
        {!isLast ? <View style={styles.spineLine} /> : null}
      </View>
      <View style={styles.journeyBody}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${locale === 'ar' ? item.program.nameAr : item.program.name}, ${universityName}, ${workflow.label(status)}`} onPress={onOpen} style={({ pressed }) => [styles.journeyMain, pressed && styles.pressed]}>
        <UniversityLogo logo={item.university.logo} size={46} />
        <View style={styles.journeyText}>
          <AppText variant="bodyMedium" numberOfLines={1}>{locale === 'ar' ? item.program.nameAr : item.program.name}</AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>{universityName}</AppText>
        </View>
        <Reicon name="chevron-forward" size={17} color={palette.textFaint} />
      </Pressable>
      <View style={styles.journeyStatus}>
        <AppText variant="label" tone={status === 'rejected' ? 'danger' : status === 'accepted' ? 'success' : 'default'} numberOfLines={1}>
          {workflow.label(status)}
        </AppText>
        <AppText variant="caption" tone="muted">{item.application.intake}</AppText>
      </View>
      {!terminal && visibleStages.length ? (
        <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={workflow.label(status)} style={styles.stageRail}>
          {visibleStages.map((entry) => (
            <View key={entry.key} style={styles.stage}>
              <View style={[styles.stageMarker, { backgroundColor: entry.order <= workflow.order(status) ? palette.brand : palette.border }]}>
                {entry.order < workflow.order(status) ? <Reicon name="checkmark" size={12} color={palette.brandInk} /> : null}
              </View>
              <AppText variant="micro" color={entry.key === status ? palette.text : palette.textMuted} numberOfLines={2}>{workflow.label(entry.key)}</AppText>
            </View>
          ))}
        </Pressable>
      ) : null}
      {status === 'awaiting_documents' && missing ? (
        <Pressable accessibilityRole="button" onPress={onDocuments} style={({ pressed }) => [styles.nextAction, pressed && styles.pressed]}>
          <AppText variant="caption" tone="brand" numberOfLines={1}>{missing} · {t('documents.filterAction')}</AppText>
          <AppText variant="label" tone="brand">{t('documents.title')}</AppText>
        </Pressable>
      ) : null}
      </View>
    </View>
  );
}

export default function StudentApplicationsScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch } = useApplications({ studentId });

  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const applications = data ?? [];
  const visibleApplications = filter === 'all' ? applications : applications.filter((item) => {
    const completed = ['accepted', 'rejected', 'closed'].includes(item.application.status);
    return filter === 'completed' ? completed : !completed;
  });

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="display">{t('applications.title')}</AppText>
          <AppText variant="caption" tone="muted">{data?.length ?? 0}</AppText>
        </View>
        <IconButton icon="add" accessibilityLabel={t('applications.newApplication')} onPress={() => router.push('/application/new')} variant="surface" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filters}>
        <Chip label={t('applications.filterAll')} count={applications.length} selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={t('applications.filterActive')} selected={filter === 'active'} onPress={() => setFilter('active')} />
        <Chip label={t('applications.filterCompleted')} selected={filter === 'completed'} onPress={() => setFilter('completed')} />
      </ScrollView>
      <DataList
        data={visibleApplications}
        keyExtractor={(item) => item.application.id}
        query={{ isLoading, isError, refetch }}
        renderItem={({ item, index }) => <ApplicationJourney item={item} isLast={index === visibleApplications.length - 1} onOpen={() => router.push(`/application/${item.application.id}`)} onDocuments={() => router.push('/student/documents')} />}
        empty={{ icon: 'document-text-outline', title: t('applications.emptyTitle'), body: t('applications.emptyBody'), actionLabel: t('applications.newApplication'), onAction: () => router.push('/application/new') }}
        separator={0}
        contentStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm },
  headerText: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  filterScroll: { flexGrow: 0, flexShrink: 0 },
  filters: { alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  list: { paddingTop: spacing.md },
  journey: { flexDirection: 'row', gap: spacing.lg },
  spine: { width: 18, alignItems: 'center', paddingTop: spacing.xl },
  spineDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 3, backgroundColor: palette.ink },
  spineLine: { width: 1, flex: 1, minHeight: 40, backgroundColor: palette.border, marginTop: spacing.sm },
  journeyBody: { flex: 1, paddingBottom: spacing['3xl'], gap: spacing.xs },
  journeyMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  journeyText: { flex: 1, gap: 2 },
  journeyStatus: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md, paddingTop: spacing.lg },
  stageRail: { flexDirection: 'row', gap: spacing.lg, paddingTop: spacing.xl },
  stage: { flex: 1, gap: spacing.sm, alignItems: 'flex-start' },
  stageMarker: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  nextAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
