import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { Reicon } from '@/components/ui/icon';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard, StudentRow, TaskRow, useRelativeLabel } from '@/components/domain/cards';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen, TabScreen } from '@/components/ui/screen';
import { Avatar, Card, ProgressBar, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleTask } from '@/data/mutations';
import { useStaffHome } from '@/data/queries';
import { formatDate, formatTime, percent } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

export default function StaffDashboardScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useStaffHome();
  const refreshControl = usePullRefresh(refetch);
  const toggleTask = useToggleTask();
  const relative = useRelativeLabel();

  const openTasks = data?.tasksDue.filter((task) => task.status === 'open') ?? [];
  const upcoming = data?.appointments.filter((appointment) => new Date(appointment.startsAt).getTime() > Date.now() - 3_600_000) ?? [];
  const load = data ? percent(data.totalApplications, data.staff.capacity) : 0;

  return (
    <TabScreen title={t('admin.title')} subtitle={data ? `${data.staff.firstName} ${data.staff.lastName} · ${data.staff.title}` : undefined}>
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      ) : isError ? (
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      ) : data ? (
        <ScrollScreen
          refreshControl={refreshControl}
        >
          <Card style={styles.loadCard}>
            <View style={styles.loadTop}>
              <View style={styles.loadBody}>
                <AppText variant="caption" tone="muted">
                  {t('home.workload')}
                </AppText>
                <AppText variant="title" weight="bold">
                  {data.totalApplications} <AppText variant="caption" tone="faint">/ {data.staff.capacity}</AppText>
                </AppText>
              </View>
              <View style={styles.loadBadge}>
                <AppText variant="label" tone="brand">
                  {load}%
                </AppText>
              </View>
            </View>
            <ProgressBar value={load} height={6} tone={load > 85 ? palette.red : palette.brand} />
            <View style={styles.miniStats}>
              <View style={styles.miniStat}>
                <AppText variant="subheading">{data.assignedStudents.length}</AppText>
                <AppText variant="caption" tone="faint" align="center">
                  {t('nav.students')}
                </AppText>
              </View>
              <View style={styles.miniDivider} />
              <View style={styles.miniStat}>
                <AppText variant="subheading">{openTasks.length}</AppText>
                <AppText variant="caption" tone="faint" align="center">
                  {t('tasks.open')}
                </AppText>
              </View>
              <View style={styles.miniDivider} />
              <View style={styles.miniStat}>
                <AppText variant="subheading" color={data.unreadThreads ? palette.brand : palette.text}>
                  {data.unreadThreads}
                </AppText>
                <AppText variant="caption" tone="faint" align="center">
                  {t('home.unreadMessages')}
                </AppText>
              </View>
            </View>
          </Card>

          <View>
            <SectionHeader title={t('home.atRisk')} meta={t('home.atRiskHint')} actionLabel={t('home.openPipeline')} onAction={() => router.push('/staff/pipeline')} />
            {data.atRisk.length ? (
              <View style={styles.stack}>
                {data.atRisk.slice(0, 2).map((item) => (
                  <ApplicationCard key={item.application.id} item={item} showStudent />
                ))}
              </View>
            ) : (
              <Card>
                <AppText variant="caption" tone="muted">
                  {t('home.noAtRisk')}
                </AppText>
              </Card>
            )}
          </View>

          <View>
            <SectionHeader title={t('home.documentsQueue')} actionLabel={t('common.seeAll')} onAction={() => router.push('/staff/students')} />
            <Card padded={false}>
              {data.documentQueue.length ? (
                data.documentQueue.slice(0, 4).map((document, index) => {
                  const student = data.assignedStudents.find((entry) => entry.student.id === document.studentId)?.student;
                  return (
                    <View key={document.id}>
                      {index > 0 ? <View style={styles.rowDivider} /> : null}
                      <View style={styles.queueRow}>
                        <Avatar firstName={student?.firstName} lastName={student?.lastName} size={34} />
                        <View style={styles.queueBody}>
                          <AppText variant="bodyMedium" numberOfLines={1}>
                            {document.title}
                          </AppText>
                          <AppText variant="caption" tone="faint" numberOfLines={1}>
                            {student ? `${student.firstName} ${student.lastName}` : ''} · {document.fileName}
                          </AppText>
                        </View>
                        <Button
                          label={t('staff.verify')}
                          size="sm"
                          variant="secondary"
                          onPress={() => router.push(`/document/${document.id}`)}
                        />
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyInCard}>
                  <AppText variant="caption" tone="muted">
                    {t('staff.queueEmpty')}
                  </AppText>
                </View>
              )}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('home.pendingTasks')} actionLabel={t('common.seeAll')} onAction={() => router.push('/staff/tasks')} />
            <Card padded={false}>
              {openTasks.length ? (
                openTasks.slice(0, 4).map((task, index) => {
                  const student = data.assignedStudents.find((entry) => entry.student.id === task.studentId)?.student;
                  return (
                    <View key={task.id}>
                      {index > 0 ? <View style={styles.rowDivider} /> : null}
                      <TaskRow
                        task={task}
                        showStudent={student ? `${student.firstName} ${student.lastName}` : undefined}
                        onToggle={() => toggleTask.mutate(task.id, { onSuccess: () => toast.show(t('tasks.complete')) })}
                      />
                    </View>
                  );
                })
              ) : (
                <View style={styles.emptyInCard}>
                  <AppText variant="caption" tone="muted">
                    {t('home.noTasks')}
                  </AppText>
                </View>
              )}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('home.assignedCases')} actionLabel={t('common.seeAll')} onAction={() => router.push('/staff/students')} />
            <Card padded={false}>
              {data.assignedStudents.length ? (
                data.assignedStudents.slice(0, 4).map((item, index) => (
                  <View key={item.student.id}>
                    {index > 0 ? <View style={styles.rowDivider} /> : null}
                    <StudentRow item={item} onPress={() => router.push(`/people/${item.student.id}`)} />
                  </View>
                ))
              ) : (
                <EmptyState icon="people-outline" title={t('staff.noStudents')} body={t('staff.noStudentsHint')} compact />
              )}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('home.appointments')} actionLabel={t('nav.calendar')} onAction={() => router.push('/calendar')} />
            <Card padded={false}>
              {upcoming.length ? (
                upcoming.slice(0, 3).map((appointment, index) => (
                  <View key={appointment.id}>
                    {index > 0 ? <View style={styles.rowDivider} /> : null}
                    <View style={styles.appointmentRow}>
                      <View style={styles.dateBadge}>
                        <AppText variant="micro" tone="brand">
                          {formatDate(appointment.startsAt, locale, 'short').slice(0, 6)}
                        </AppText>
                        <AppText variant="caption" weight="semibold">
                          {formatTime(appointment.startsAt, locale)}
                        </AppText>
                      </View>
                      <View style={styles.appointmentBody}>
                        <AppText variant="bodyMedium" numberOfLines={1}>
                          {appointment.title}
                        </AppText>
                        <AppText variant="caption" tone="faint">
                          {formatDate(appointment.startsAt, locale, 'medium')}
                          {appointment.location ? ` · ${appointment.location}` : ''}
                        </AppText>
                      </View>
                      <StatusPill label={t(`appointmentStatus.${appointment.status}`)} tone={appointment.status === 'confirmed' ? 'success' : appointment.status === 'requested' ? 'brand' : 'neutral'} size="sm" />
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyInCard}>
                  <AppText variant="caption" tone="muted">
                    {t('staff.noAppointments')}
                  </AppText>
                </View>
              )}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('home.teamActivity')} actionLabel={t('admin.audit')} onAction={() => router.push('/config/audit')} />
            <Card padded={false}>
              {data.recentActivity.slice(0, 5).map((event, index) => (
                <View key={event.id}>
                  {index > 0 ? <View style={styles.rowDivider} /> : null}
                  <View style={styles.auditRow}>
                    <View style={styles.auditIcon}>
                      <Reicon name="pulse-outline" size={14} color={palette.textMuted} />
                    </View>
                    <View style={styles.auditBody}>
                      <AppText variant="caption" numberOfLines={1}>
                        {event.action}
                      </AppText>
                      <AppText variant="caption" tone="faint" numberOfLines={1}>
                        {event.actorName} · {relative(event.at)}
                      </AppText>
                    </View>
                  </View>
                </View>
              ))}
            </Card>
          </View>
        </ScrollScreen>
      ) : null}
    </TabScreen>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  stack: { gap: spacing.lg },
  loadCard: { gap: spacing.lg },
  loadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  loadBody: { gap: 2 },
  loadBadge: { paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: 999, backgroundColor: palette.brandWash },
  miniStats: { flexDirection: 'row', alignItems: 'flex-start' },
  miniStat: { flex: 1, alignItems: 'center', gap: 1 },
  miniDivider: { width: StyleSheet.hairlineWidth, height: 26, backgroundColor: palette.border },
  rowDivider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  emptyInCard: { padding: spacing.xl },
  queueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  queueBody: { flex: 1, gap: 1 },
  appointmentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  dateBadge: { width: 58, paddingVertical: spacing.sm, borderRadius: 9, backgroundColor: palette.brandWash, alignItems: 'center', gap: 1 },
  appointmentBody: { flex: 1, gap: 1 },
  auditRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  auditIcon: { width: 26, height: 26, borderRadius: 13, backgroundColor: palette.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  auditBody: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
