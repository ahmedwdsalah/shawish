import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import type { ApplicationSummary } from '@/data/repository';
import { TaskRow, UniversityLogo } from '@/components/domain/cards';
import { UniversityCampusPhoto, universityCampusImages } from '@/components/domain/university-campus';
import { useWorkflow } from '@/components/domain/status';
import { Button, IconButton } from '@/components/ui/button';
import { Reicon } from '@/components/ui/icon';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useStudentHome, useUniversities } from '@/data/queries';
import { useToggleTask } from '@/data/mutations';
import { useLocale } from '@/i18n/use-locale';
import { formatDate, formatTime } from '@/lib/format';
import { palette, radius, spacing } from '@/theme/tokens';

function ApplicationProgress({ value, label, onPress }: { value: number; label: string; onPress: () => void }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const radiusValue = 30;
  const circumference = 2 * Math.PI * radiusValue;
  const bounded = Math.max(0, Math.min(value, 100));

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${bounded}%`} onPress={onPress} style={styles.progressMetric}>
      <View style={styles.progressRing} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: bounded }}>
        <Svg width={76} height={76} viewBox="0 0 76 76" style={StyleSheet.absoluteFill}>
          <Circle cx={38} cy={38} r={radiusValue} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
          <Circle
            cx={38}
            cy={38}
            r={radiusValue}
            fill="none"
            stroke={palette.brand}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - bounded / 100)}
            rotation={-90}
            origin="38, 38"
          />
        </Svg>
        <AppText variant="bodyMedium" weight="bold" color="#FFFFFF" align="center">{bounded}%</AppText>
      </View>
      <AppText variant="micro" color="#FFFFFF" numberOfLines={1}>{label}</AppText>
    </Pressable>
  );
}

function ApplicationRow({
  item,
  onPress,
  progress,
  status,
}: {
  item: ApplicationSummary;
  onPress: () => void;
  progress: number;
  status: string;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { locale } = useLocale();
  const programName = locale === 'ar' ? item.program.nameAr : item.program.name;
  const universityName = locale === 'ar' ? item.university.nameAr : item.university.name;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${programName}, ${universityName}, ${status}`}
      onPress={onPress}
      style={({ pressed }) => [styles.applicationRow, pressed && styles.pressed]}
    >
      <UniversityLogo logo={item.university.logo} size={42} />
      <View style={styles.applicationRowText}>
        <AppText variant="bodyMedium" numberOfLines={1}>{programName}</AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>{universityName} · {status}</AppText>
      </View>
      <AppText variant="label" color={palette.textMuted}>{progress}%</AppText>
    </Pressable>
  );
}

export default function StudentHomeScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useStudentHome();
  const { data: universities } = useUniversities();
  const refreshControl = usePullRefresh(refetch);
  const toggleTask = useToggleTask();
  const workflow = useWorkflow();
  const insets = useSafeAreaInsets();
  const [selectedApplicationId, setSelectedApplicationId] = useState<string>();

  const attention = data?.documents.filter((document) => document.status === 'rejected' || document.status === 'missing') ?? [];
  const openTasks = data?.tasks.filter((task) => task.status === 'open') ?? [];
  const upcomingAppointments = data?.appointments.filter((appointment) => new Date(appointment.startsAt).getTime() > Date.now() - 3_600_000) ?? [];
  const activeApplications = data?.applications.filter((application) => !['accepted', 'rejected', 'closed'].includes(application.application.status)) ?? [];
  const primaryApplication = activeApplications.find((item) => item.application.id === selectedApplicationId)
    ?? data?.nextAction?.application
    ?? activeApplications[0]
    ?? data?.applications.find((item) => item.application.id === selectedApplicationId)
    ?? data?.applications[0];
  const otherApplications = data?.applications.filter((item) => item.application.id !== primaryApplication?.application.id).slice(0, 2) ?? [];
  const opportunities = (universities ?? []).filter((university) => universityCampusImages(university.logo).length).slice(0, 3);

  return (
    <View style={styles.safe}>
      {isLoading ? (
        <View style={[styles.loading, { paddingTop: insets.top + spacing.xl }]}><ListSkeleton rows={5} /></View>
      ) : isError ? (
        <View style={[styles.loading, { paddingTop: insets.top + spacing.xl }]}><ErrorState onRetry={() => refetch()} /></View>
      ) : data ? (
        <>
        <ScrollScreen
          contentStyle={[styles.content, { paddingTop: primaryApplication ? 0 : insets.top + spacing.sm }]}
          refreshControl={refreshControl}
        >
          {!primaryApplication ? <View style={styles.topBar}>
            <View style={styles.greeting}><AppText variant="title" weight="bold" numberOfLines={1}>{t('home.greeting')}, {data.student.firstName}</AppText></View>
            <View style={styles.topActions}>
              <IconButton icon="notifications-outline" accessibilityLabel={t('nav.notifications')} badge={data.unreadNotifications} onPress={() => router.push('/notifications')} />
              <Pressable accessibilityRole="button" accessibilityLabel={t('nav.profile')} onPress={() => router.push('/settings')}><Avatar firstName={data.student.firstName} lastName={data.student.lastName} size={36} /></Pressable>
            </View>
          </View> : null}

          {primaryApplication ? (
            <View style={styles.journeyGroup}>
              <Animated.View key={primaryApplication.application.id} entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)} style={[styles.journey, { paddingTop: insets.top + spacing.lg }]}>
                {universityCampusImages(primaryApplication.university.logo).length ? <UniversityCampusPhoto logo={primaryApplication.university.logo} style={StyleSheet.absoluteFill} accessible={false} accessibilityLabel="" /> : null}
                <LinearGradient colors={['rgba(0,0,0,0.62)', 'rgba(0,0,0,0.20)', '#101412']} locations={[0, 0.36, 1]} style={StyleSheet.absoluteFill} />
                <View style={styles.topBar}>
                  <View style={styles.greeting}>
                    <AppText variant="caption" color="#DFE6E1">{t('home.greeting')}</AppText>
                    <AppText variant="title" weight="bold" color="#FFFFFF" numberOfLines={1}>{data.student.firstName}</AppText>
                  </View>
                  <View style={styles.topActions}>
                    {data.advisor ? <View style={styles.heroIcon}><IconButton icon="chatbubble-ellipses-outline" iconColor="#FFFFFF" accessibilityLabel={t('home.messageAdvisor')} onPress={() => data.threads[0] ? router.push(`/chat/${data.threads[0].thread.id}`) : router.push('/student/messages')} /></View> : null}
                    <View style={styles.heroIcon}><IconButton icon="notifications-outline" iconColor="#FFFFFF" accessibilityLabel={t('nav.notifications')} badge={data.unreadNotifications} onPress={() => router.push('/notifications')} /></View>
                    <Pressable accessibilityRole="button" accessibilityLabel={t('nav.profile')} onPress={() => router.push('/settings')}><Avatar firstName={data.student.firstName} lastName={data.student.lastName} size={36} /></Pressable>
                  </View>
                </View>
                <View style={styles.journeyTop}>
                  <View style={styles.university}>
                    <UniversityLogo logo={primaryApplication.university.logo} size={42} />
                    <View style={styles.universityText}>
                      <AppText variant="caption" color="#FFFFFF" numberOfLines={1}>
                        {locale === 'ar' ? primaryApplication.university.nameAr : primaryApplication.university.name}
                      </AppText>
                      <AppText variant="label" color="#BCEFD4">{primaryApplication.application.intake}</AppText>
                    </View>
                  </View>
                  <ApplicationProgress value={workflow.progress(primaryApplication.application.status)} label={t('home.progress')} onPress={() => router.push(`/application/${primaryApplication.application.id}`)} />
                </View>
                <View style={styles.journeyText}>
                  <AppText variant="display" weight="bold" color="#FFFFFF" numberOfLines={2} style={[styles.heroTitle, locale !== 'ar' && { letterSpacing: -0.5 }]}>
                    {locale === 'ar' ? primaryApplication.program.nameAr : primaryApplication.program.name}
                  </AppText>
                  <View style={styles.statusLine}>
                    <View style={[styles.statusDot, { backgroundColor: primaryApplication.application.status === 'awaiting_documents' ? palette.brand : palette.blue }]} />
                    <AppText variant="bodyMedium" color="#FFFFFF">{workflow.label(primaryApplication.application.status)}</AppText>
                  </View>
                  {data.nextAction?.application.application.id === primaryApplication.application.id ? (
                    <Pressable accessibilityRole="button" onPress={() => router.push('/student/documents')} style={styles.heroNextAction}>
                      <AppText variant="label" color="#D6F8DF">{data.nextAction.missing} · {t('documents.filterAction')}</AppText>
                      <Reicon name="chevron-forward" size={14} color="#D6F8DF" />
                    </Pressable>
                  ) : null}
                </View>
                <View style={styles.journeyFooter}>
                  <Button label={t('home.openApplication')} variant="primary" labelColor="#101412" style={styles.heroButton} onPress={() => router.push(`/application/${primaryApplication.application.id}`)} fullWidth />
                </View>
              </Animated.View>
              {otherApplications.length ? (
                <ScrollView key={locale} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.applicationPicker}>
                  {otherApplications.map((item) => (
                    <ApplicationRow
                      key={item.application.id}
                      item={item}
                      progress={workflow.progress(item.application.status)}
                      status={workflow.label(item.application.status)}
                      onPress={() => setSelectedApplicationId(item.application.id)}
                    />
                  ))}
                </ScrollView>
              ) : null}
              <Pressable accessibilityRole="button" onPress={() => router.push('/student/applications')} style={styles.seeAll}>
                <AppText variant="label" tone="muted">{t('home.myApplications')} ({data.applications.length})</AppText>
                <AppText variant="label" tone="brand">{t('common.seeAll')}</AppText>
              </Pressable>
            </View>
          ) : (
            <EmptyState icon="school-outline" title={t('home.noApplicationsTitle')} body={t('home.noApplicationsBody')} actionLabel={t('home.browseUniversities')} onAction={() => router.push('/student/universities')} />
          )}

          {attention.length || openTasks.length || upcomingAppointments.length ? (
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <AppText variant="heading">{t('home.nextAction')}</AppText>
                <AppText variant="caption" tone="muted">{attention.length + openTasks.length + upcomingAppointments.length}</AppText>
              </View>
              {attention.length ? (
                <View style={styles.actionGroup}>
                  {attention.slice(0, 2).map((document, index) => (
                    <View key={document.id} style={index ? styles.divided : undefined}>
                      <Pressable accessibilityRole="button" accessibilityLabel={`${t(`docKind.${document.kind}`)}, ${t(`docStatus.${document.status}`)}`} onPress={() => router.push(`/document/${document.id}`)} style={styles.attentionRow}>
                        <View style={styles.attentionIcon}><Reicon name={document.status === 'rejected' ? 'alert-circle-outline' : 'document-outline'} size={20} color={document.status === 'rejected' ? palette.red : palette.brand} /></View>
                        <View style={styles.attentionText}>
                          <AppText variant="bodyMedium" numberOfLines={1}>{t(`docKind.${document.kind}`)}</AppText>
                          <AppText variant="caption" tone={document.status === 'rejected' ? 'danger' : 'muted'}>{t(`docStatus.${document.status}`)}</AppText>
                        </View>
                        <Reicon name="chevron-forward" size={17} color={palette.textMuted} />
                      </Pressable>
                    </View>
                  ))}
                  <Pressable onPress={() => router.push('/student/documents')} accessibilityRole="button" style={styles.inlineAction}>
                    <AppText variant="label" tone="brand">{t('home.documentsAttention')}</AppText>
                    <AppText variant="caption" tone="muted">{t('common.seeAll')}</AppText>
                  </Pressable>
                </View>
              ) : null}
              {openTasks.length ? (
                <View style={styles.actionGroup}>
                  {openTasks.slice(0, 2).map((task, index) => (
                    <View key={task.id} style={index ? styles.divided : undefined}>
                      <TaskRow task={task} onPress={() => router.push('/tasks')} onToggle={() => toggleTask.mutate(task.id, { onSuccess: () => toast.show(t('tasks.complete')) })} />
                    </View>
                  ))}
                  <Pressable onPress={() => router.push('/tasks')} accessibilityRole="button" style={styles.inlineAction}>
                    <AppText variant="label" tone="brand">{t('home.pendingTasks')}</AppText>
                    <AppText variant="caption" tone="muted">{t('common.seeAll')}</AppText>
                  </Pressable>
                </View>
              ) : null}
              {upcomingAppointments.length ? (
                <View style={styles.actionGroup}>
                  {upcomingAppointments.slice(0, 2).map((appointment) => (
                    <Pressable key={appointment.id} accessibilityRole="button" onPress={() => router.push('/calendar')} style={({ pressed }) => [styles.appointmentRow, pressed && styles.pressed]}>
                      <View style={styles.appointmentDate}>
                        <AppText variant="micro" tone="brand">{formatDate(appointment.startsAt, locale, 'short').slice(0, 6)}</AppText>
                        <AppText variant="caption" weight="semibold">{formatTime(appointment.startsAt, locale)}</AppText>
                      </View>
                      <View style={styles.appointmentBody}>
                        <AppText variant="bodyMedium" numberOfLines={1}>{appointment.title}</AppText>
                        <AppText variant="caption" tone="muted" numberOfLines={1}>{appointment.mode === 'online' ? t('calendar.modeOnline') : appointment.mode === 'in_person' ? t('calendar.modeInPerson') : t('calendar.modePhone')}{appointment.location ? ` · ${appointment.location}` : ''}</AppText>
                      </View>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {opportunities.length ? (
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <AppText variant="heading">{t('universities.campusLife')}</AppText>
                <Pressable accessibilityRole="button" onPress={() => router.push('/student/universities')}><AppText variant="label" tone="brand">{t('common.seeAll')}</AppText></Pressable>
              </View>
              <ScrollView key={locale} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.opportunities}>
                {opportunities.map((university) => (
                  <Pressable key={university.id} accessibilityRole="button" accessibilityLabel={locale === 'ar' ? university.nameAr : university.name} onPress={() => router.push(`/university/${university.id}`)} style={styles.opportunity}>
                    <UniversityCampusPhoto logo={university.logo} style={styles.opportunityImage} accessibilityLabel="" accessible={false} />
                    <AppText variant="bodyMedium" numberOfLines={1}>{locale === 'ar' ? university.nameAr : university.name}</AppText>
                    <AppText variant="caption" tone="muted">{university.city}</AppText>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {data.advisor ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`${t('home.messageAdvisor')}, ${data.advisor.firstName} ${data.advisor.lastName}`} onPress={() => {
              const thread = data.threads[0];
              if (thread) router.push(`/chat/${thread.thread.id}`);
              else router.push('/student/messages');
            }} style={({ pressed }) => [styles.advisor, pressed && styles.pressed]}>
              <Avatar firstName={data.advisor.firstName} lastName={data.advisor.lastName} size={42} />
              <View style={styles.advisorBody}>
                <AppText variant="bodyMedium">{data.advisor.firstName} {data.advisor.lastName}</AppText>
                <AppText variant="caption" tone="muted" numberOfLines={1}>{data.advisor.title}</AppText>
              </View>
              <AppText variant="label" tone="brand">{t('home.messageAdvisor')}</AppText>
            </Pressable>
          ) : null}
        </ScrollScreen>
        </>
      ) : null}
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.65)', 'transparent']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 10 }} />
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  loading: { padding: spacing.xl },
  content: { paddingTop: spacing.sm, gap: spacing['3xl'] },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  greeting: { flex: 1, gap: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  journeyGroup: { gap: spacing.lg },
  journey: { minHeight: 470, marginHorizontal: -spacing.xl, backgroundColor: '#25342C', padding: spacing.xl, gap: spacing.lg, overflow: 'hidden', justifyContent: 'space-between' },
  journeyTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  university: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  universityText: { flex: 1, gap: 2 },
  progressRing: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  progressMetric: { alignItems: 'center', gap: spacing.xs },
  journeyText: { gap: spacing.sm, paddingTop: spacing['3xl'] },
  heroTitle: { fontSize: 30, lineHeight: 36 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  journeyFooter: { paddingTop: spacing.xs },
  heroButton: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  applicationPicker: { gap: spacing.md, paddingVertical: spacing.xs },
  actionGroup: { gap: spacing.xs },
  attentionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 72 },
  attentionIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surfaceRaised },
  attentionText: { flex: 1, gap: spacing.xs },
  applicationRow: { width: 250, minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, borderRadius: 16, backgroundColor: palette.surface },
  applicationRowText: { flex: 1, gap: 2 },
  seeAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.xs },
  section: { gap: spacing.lg },
  sectionHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.sm },
  opportunities: { gap: spacing.lg },
  opportunity: { width: 172, gap: spacing.xs },
  opportunityImage: { width: 172, height: 126, borderRadius: radius.xl, backgroundColor: palette.surfaceRaised, marginBottom: spacing.xs },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  inlineAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  appointmentRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  appointmentDate: { width: 58, alignItems: 'center', gap: 1 },
  appointmentBody: { flex: 1, gap: 2 },
  advisor: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  advisorBody: { flex: 1, gap: 2 },
  heroIcon: { borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)' },
  heroNextAction: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xs },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
