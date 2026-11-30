import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard, DocumentRow, TaskRow, useRelativeLabel } from '@/components/domain/cards';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen, TabScreen } from '@/components/ui/screen';
import { Avatar, Card, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useStudentHome } from '@/data/queries';
import { useToggleTask } from '@/data/mutations';
import { useSession } from '@/data/store';
import { formatDate, formatTime } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function StudentHomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const { data, isLoading, isError, refetch, isRefetching } = useStudentHome();
  const toggleTask = useToggleTask();
  const relative = useRelativeLabel();

  const attention = data?.documents.filter((document) => document.status === 'rejected' || document.status === 'missing') ?? [];
  const openTasks = data?.tasks.filter((task) => task.status === 'open') ?? [];
  const upcomingAppointments = data?.appointments.filter((appointment) => new Date(appointment.startsAt).getTime() > Date.now() - 3_600_000) ?? [];
  const activeApplications = data?.applications.filter((application) => !['accepted', 'rejected', 'closed'].includes(application.application.status)) ?? [];

  return (
    <TabScreen title={t('home.greeting')} subtitle={data ? `${data.student.firstName} · ${t(`stage.${data.student.stage}`)}` : undefined}>
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      ) : isError ? (
        <View style={styles.pad}>
          <ErrorState onRetry={() => refetch()} />
        </View>
      ) : data ? (
        <ScrollScreen
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={palette.brand} colors={[palette.brand]} progressBackgroundColor={palette.surface} />
          }
        >
          {data.nextAction ? (
            <Card style={styles.nextCard}>
              <View style={styles.nextTop}>
                <AppText variant="micro" tone="brand">
                  {t('home.nextAction').toUpperCase()}
                </AppText>
                <StatusPill label={t('applications.missing')} tone="brand" size="sm" />
              </View>
              <AppText variant="heading" numberOfLines={2}>
                {t('home.nextActionBody', {
                  count: data.nextAction.missing,
                  university: locale === 'ar' ? data.nextAction.application.university.nameAr : data.nextAction.application.university.name,
                })}
              </AppText>
              <Button
                label={t('home.openApplication')}
                variant="ghost"
                size="sm"
                icon="arrow-forward"
                iconPosition="trailing"
                onPress={() => router.push(`/application/${data.nextAction?.application.application.id}`)}
                style={styles.nextButton}
              />
            </Card>
          ) : null}

          <Card padded={false} style={styles.statStrip}>
            <View style={styles.statCell}>
              <AppText variant="title" weight="bold">
                {activeApplications.length}
              </AppText>
              <AppText variant="caption" tone="muted" align="center">
                {t('home.activeApplications')}
              </AppText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <AppText variant="title" weight="bold" color={attention.length ? palette.brand : palette.text}>
                {attention.length}
              </AppText>
              <AppText variant="caption" tone="muted" align="center">
                {t('home.documentsAttention')}
              </AppText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCell}>
              <AppText variant="title" weight="bold">
                {openTasks.length}
              </AppText>
              <AppText variant="caption" tone="muted" align="center">
                {t('home.pendingTasks')}
              </AppText>
            </View>
          </Card>

          <View>
            <SectionHeader
              title={t('home.myApplications')}
              meta={data.applications.length ? `${data.applications.length}` : undefined}
              actionLabel={data.applications.length ? t('common.seeAll') : undefined}
              onAction={() => router.push('/student/applications')}
            />
            {data.applications.length ? (
              <View style={styles.stack}>
                {data.applications.slice(0, 3).map((item) => (
                  <ApplicationCard key={item.application.id} item={item} />
                ))}
              </View>
            ) : (
              <EmptyState
                icon="school-outline"
                title={t('home.noApplicationsTitle')}
                body={t('home.noApplicationsBody')}
                actionLabel={t('home.browseUniversities')}
                onAction={() => router.push('/student/universities')}
              />
            )}
          </View>

          {attention.length ? (
            <View>
              <SectionHeader
                title={t('home.documentsAttention')}
                actionLabel={t('common.seeAll')}
                onAction={() => router.push('/student/documents')}
              />
              <Card padded={false}>
                {attention.slice(0, 3).map((document, index) => (
                  <View key={document.id}>
                    {index > 0 ? <View style={styles.rowDivider} /> : null}
                    <DocumentRow document={document} onPress={() => router.push(`/document/${document.id}`)} />
                  </View>
                ))}
              </Card>
            </View>
          ) : null}

          <View>
            <SectionHeader title={t('home.pendingTasks')} actionLabel={t('common.seeAll')} onAction={() => router.push('/tasks')} />
            <Card padded={false}>
              {openTasks.length ? (
                openTasks.slice(0, 4).map((task, index) => (
                  <View key={task.id}>
                    {index > 0 ? <View style={styles.rowDivider} /> : null}
                    <TaskRow
                      task={task}
                      onToggle={() =>
                        toggleTask.mutate(task.id, { onSuccess: () => toast.show(task.status === 'open' ? t('tasks.complete') : t('tasks.reopen')) })
                      }
                    />
                  </View>
                ))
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
            <SectionHeader title={t('home.appointments')} actionLabel={t('nav.calendar')} onAction={() => router.push('/calendar')} />
            <Card padded={false}>
              {upcomingAppointments.length ? (
                upcomingAppointments.slice(0, 2).map((appointment, index) => (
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
                          {appointment.mode === 'online' ? t('calendar.modeOnline') : appointment.mode === 'in_person' ? t('calendar.modeInPerson') : t('calendar.modePhone')}
                          {appointment.location ? ` · ${appointment.location}` : ''}
                        </AppText>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View style={styles.emptyInCard}>
                  <AppText variant="caption" tone="muted">
                    {t('home.noAppointments')}
                  </AppText>
                </View>
              )}
            </Card>
          </View>

          {data.advisor ? (
            <Card style={styles.advisorCard}>
              <Avatar firstName={data.advisor.firstName} lastName={data.advisor.lastName} size={44} />
              <View style={styles.advisorBody}>
                <AppText variant="micro" tone="faint">
                  {t('home.advisor').toUpperCase()}
                </AppText>
                <AppText variant="bodyMedium">
                  {data.advisor.firstName} {data.advisor.lastName}
                </AppText>
                <AppText variant="caption" tone="faint">
                  {data.advisor.title}
                </AppText>
              </View>
              <Button
                label={t('home.messageAdvisor')}
                variant="secondary"
                size="sm"
                icon="chatbubble-outline"
                onPress={() => {
                  const thread = data.threads[0];
                  if (thread) router.push(`/chat/${thread.thread.id}`);
                  else router.push('/student/messages');
                }}
              />
            </Card>
          ) : null}

          <View style={styles.footerMeta}>
            <Ionicons name="sync-outline" size={13} color={palette.textFaint} />
            <AppText variant="caption" tone="faint">
              {t('app.demoBanner')} · {session?.isDemo ? t('app.demoMode') : ''} {relative(data.student.lastActivityAt)}
            </AppText>
          </View>
        </ScrollScreen>
      ) : null}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.xl },
  stack: { gap: spacing.lg },
  nextCard: { gap: spacing.md, borderColor: 'rgba(30,215,96,0.4)', backgroundColor: palette.brandWash },
  nextTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nextButton: { alignSelf: 'flex-start', marginStart: -spacing.lg },
  statStrip: { flexDirection: 'row', alignItems: 'stretch' },
  statCell: { flex: 1, paddingVertical: spacing.lg, paddingHorizontal: spacing.md, alignItems: 'center', gap: 2 },
  statDivider: { width: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginVertical: spacing.lg },
  rowDivider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  emptyInCard: { padding: spacing.xl },
  appointmentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  dateBadge: {
    width: 58,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: palette.brandWash,
    alignItems: 'center',
    gap: 1,
  },
  appointmentBody: { flex: 1, gap: 1 },
  advisorCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  advisorBody: { flex: 1, gap: 1 },
  footerMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' },
});
