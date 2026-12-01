import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import type { ApplicationSummary } from '@/data/repository';
import { DocumentRow, TaskRow, UniversityLogo } from '@/components/domain/cards';
import { useWorkflow } from '@/components/domain/status';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useStudentHome } from '@/data/queries';
import { useToggleTask } from '@/data/mutations';
import { useLocale } from '@/i18n/use-locale';
import { formatDate, formatTime } from '@/lib/format';
import { palette, radius, spacing } from '@/theme/tokens';

function ApplicationProgress({ value, label }: { value: number; label: string }) {
  const radiusValue = 30;
  const circumference = 2 * Math.PI * radiusValue;
  const bounded = Math.max(0, Math.min(value, 100));

  return (
    <View style={styles.progressMetric}>
      <View style={styles.progressRing} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: bounded }}>
        <Svg width={76} height={76} viewBox="0 0 76 76" style={StyleSheet.absoluteFill}>
          <Circle cx={38} cy={38} r={radiusValue} fill="none" stroke={palette.border} strokeWidth={4} />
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
        <AppText variant="bodyMedium" weight="bold" align="center">{bounded}%</AppText>
      </View>
      <AppText variant="micro" tone="muted" numberOfLines={1}>{label}</AppText>
    </View>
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
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useStudentHome();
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

  return (
    <View style={styles.safe}>
      {isLoading ? (
        <View style={[styles.loading, { paddingTop: insets.top + spacing.xl }]}><ListSkeleton rows={5} /></View>
      ) : isError ? (
        <View style={[styles.loading, { paddingTop: insets.top + spacing.xl }]}><ErrorState onRetry={() => refetch()} /></View>
      ) : data ? (
        <>
        <ScrollScreen
          contentStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}
          refreshControl={refreshControl}
        >
          <View style={styles.topBar}>
            <View style={styles.greeting}>
              <AppText variant="title" weight="bold" numberOfLines={1}>{t('home.greeting')}, {data.student.firstName}</AppText>
            </View>
            <View style={styles.topActions}>
              <IconButton icon="notifications-outline" accessibilityLabel={t('nav.notifications')} badge={data.unreadNotifications} onPress={() => router.push('/notifications')} />
              <Pressable accessibilityRole="button" accessibilityLabel={t('nav.profile')} onPress={() => router.push('/settings')}>
                <Avatar firstName={data.student.firstName} lastName={data.student.lastName} size={36} />
              </Pressable>
            </View>
          </View>

          {primaryApplication ? (
            <View style={styles.journeyGroup}>
              <View style={styles.journey}>
                <View style={styles.journeyTop}>
                  <View style={styles.university}>
                    <UniversityLogo logo={primaryApplication.university.logo} size={42} />
                    <View style={styles.universityText}>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>
                        {locale === 'ar' ? primaryApplication.university.nameAr : primaryApplication.university.name}
                      </AppText>
                      <AppText variant="label" tone="brand">{primaryApplication.application.intake}</AppText>
                    </View>
                  </View>
                  <ApplicationProgress value={workflow.progress(primaryApplication.application.status)} label={t('home.progress')} />
                </View>
                <View style={styles.journeyText}>
                  <AppText variant="heading" numberOfLines={2}>
                    {locale === 'ar' ? primaryApplication.program.nameAr : primaryApplication.program.name}
                  </AppText>
                  <View style={styles.statusLine}>
                    <View style={[styles.statusDot, { backgroundColor: primaryApplication.application.status === 'awaiting_documents' ? palette.brand : palette.blue }]} />
                    <AppText variant="bodyMedium" tone="muted">{workflow.label(primaryApplication.application.status)}</AppText>
                  </View>
                  {data.nextAction?.application.application.id === primaryApplication.application.id ? (
                    <AppText variant="caption" tone="muted" numberOfLines={2}>
                      {t('home.nextActionBody', { count: data.nextAction.missing, university: locale === 'ar' ? primaryApplication.university.nameAr : primaryApplication.university.name })}
                    </AppText>
                  ) : null}
                </View>
                <View style={styles.journeyFooter}>
                  <Button label={t('home.openApplication')} variant="primary" onPress={() => router.push(`/application/${primaryApplication.application.id}`)} fullWidth />
                </View>
              </View>
              {otherApplications.length ? (
                <View style={styles.applicationPicker}>
                  {otherApplications.map((item) => (
                    <ApplicationRow
                      key={item.application.id}
                      item={item}
                      progress={workflow.progress(item.application.status)}
                      status={workflow.label(item.application.status)}
                      onPress={() => setSelectedApplicationId(item.application.id)}
                    />
                  ))}
                </View>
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
                      <DocumentRow document={document} onPress={() => router.push(`/document/${document.id}`)} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  loading: { padding: spacing.xl },
  content: { paddingTop: spacing.sm, gap: spacing['3xl'] },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  greeting: { flex: 1, gap: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  journeyGroup: { gap: spacing.lg },
  journey: { backgroundColor: palette.surfaceRaised, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  journeyTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  university: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  universityText: { flex: 1, gap: 2 },
  progressRing: { width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  progressMetric: { alignItems: 'center', gap: spacing.xs },
  journeyText: { gap: spacing.sm },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  journeyFooter: { paddingTop: spacing.xs },
  applicationPicker: { gap: spacing.xs },
  actionGroup: { gap: spacing.xs },
  applicationRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.sm, borderRadius: radius.md },
  applicationRowText: { flex: 1, gap: 2 },
  seeAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: spacing.xs },
  section: { gap: spacing.lg },
  sectionHeading: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  inlineAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  appointmentRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  appointmentDate: { width: 58, alignItems: 'center', gap: 1 },
  appointmentBody: { flex: 1, gap: 2 },
  advisor: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  advisorBody: { flex: 1, gap: 2 },
  pressed: { opacity: 0.75 },
});
