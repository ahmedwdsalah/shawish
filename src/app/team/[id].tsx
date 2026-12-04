import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard, StudentRow, TaskRow, useRelativeLabel } from '@/components/domain/cards';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar, Card, Divider, ProgressBar, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToggleTask } from '@/data/mutations';
import { useStaffMember } from '@/data/queries';
import { formatDate, percent } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

export default function StaffMemberScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const relative = useRelativeLabel();
  const { data, isLoading, isError, refetch } = useStaffMember(id);
  const toggleTask = useToggleTask();

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.staffProfile') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.staffProfile') }} />
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      </>
    );
  }

  const { staff, students, applications, tasks, audit } = data;
  const activeCases = applications.filter((application) => !['accepted', 'rejected', 'closed', 'draft'].includes(application.application.status)).length;
  const load = percent(activeCases, staff.capacity);

  return (
    <>
      <Stack.Screen options={{ title: `${staff.firstName} ${staff.lastName}` }} />
      <ScrollScreen>
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <Avatar firstName={staff.firstName} lastName={staff.lastName} size={54} />
            <View style={styles.heroBody}>
              <AppText variant="heading" numberOfLines={2}>
                {staff.firstName} {staff.lastName}
              </AppText>
              <AppText variant="caption" tone="muted">
                {staff.title}
              </AppText>
              <AppText variant="caption" tone="faint">
                {staff.office} · {t('admin.joined', { date: formatDate(staff.joinedAt, locale, 'medium') })}
              </AppText>
            </View>
          </View>
          <View style={styles.heroMeta}>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('admin.languages').toUpperCase()}
              </AppText>
              <AppText variant="caption" numberOfLines={2}>
                {staff.languages.join(', ')}
              </AppText>
            </View>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('admin.specialties').toUpperCase()}
              </AppText>
              <AppText variant="caption" numberOfLines={2}>
                {staff.specialties.join(', ')}
              </AppText>
            </View>
          </View>
        </Card>

        <Card style={styles.loadCard}>
          <View style={styles.loadTop}>
            <AppText variant="caption" tone="muted">
              {t('admin.activeCases')}
            </AppText>
            <AppText variant="caption" tone={load > 85 ? 'danger' : 'brand'}>
              {activeCases} / {staff.capacity}
            </AppText>
          </View>
          <ProgressBar value={load} height={6} tone={load > 85 ? palette.red : palette.brand} />
          <View style={styles.miniStats}>
            <View style={styles.miniStat}>
              <AppText variant="subheading">{students.length}</AppText>
              <AppText variant="caption" tone="faint">
                {t('nav.students')}
              </AppText>
            </View>
            <View style={styles.miniDivider} />
            <View style={styles.miniStat}>
              <AppText variant="subheading">{applications.length}</AppText>
              <AppText variant="caption" tone="faint">
                {t('nav.applications')}
              </AppText>
            </View>
            <View style={styles.miniDivider} />
            <View style={styles.miniStat}>
              <AppText variant="subheading">{tasks.filter((task) => task.status === 'open').length}</AppText>
              <AppText variant="caption" tone="faint">
                {t('tasks.open')}
              </AppText>
            </View>
          </View>
        </Card>

        <View>
          <SectionHeader title={t('home.assignedCases')} actionLabel={t('nav.people')} onAction={() => router.push('/admin/people')} />
          {students.length ? (
            <Card padded={false}>
              {students.map((entry, index) => (
                <View key={entry.student.id}>
                  {index > 0 ? <Divider inset={spacing.xl} /> : null}
                  <StudentRow item={entry} onPress={() => router.push(`/people/${entry.student.id}`)} />
                </View>
              ))}
            </Card>
          ) : (
            <EmptyState icon="people-outline" title={t('staff.noStudents')} compact />
          )}
        </View>

        <View>
          <SectionHeader title={t('staff.allApplications')} meta={`${applications.length}`} />
          <View style={styles.stack}>
            {applications.length ? (
              applications.map((item) => <ApplicationCard key={item.application.id} item={item} showStudent />)
            ) : (
              <EmptyState icon="document-text-outline" title={t('applications.emptyTitle')} compact />
            )}
          </View>
        </View>

        <View>
          <SectionHeader title={t('nav.tasks')} />
          <Card padded={false}>
            {tasks.length ? (
              tasks.map((task, index) => (
                <View key={task.id}>
                  {index > 0 ? <Divider inset={spacing.xl} /> : null}
                  <TaskRow task={task} onToggle={() => toggleTask.mutate(task.id)} />
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <AppText variant="caption" tone="muted">
                  {t('tasks.emptyOpen')}
                </AppText>
              </View>
            )}
          </Card>
        </View>

        <View>
          <SectionHeader title={t('admin.audit')} actionLabel={t('common.seeAll')} onAction={() => router.push('/config/audit')} />
          <Card padded={false}>
            {audit.length ? (
              audit.map((event, index) => (
                <View key={event.id}>
                  {index > 0 ? <Divider inset={spacing.xl} /> : null}
                  <View style={styles.auditRow}>
                    <Reicon name="pulse-outline" size={15} color={palette.textFaint} />
                    <View style={styles.auditBody}>
                      <AppText variant="caption" numberOfLines={1}>
                        {event.action}
                      </AppText>
                      <AppText variant="caption" tone="faint" numberOfLines={1}>
                        {event.detail ?? event.entity} · {relative(event.at)}
                      </AppText>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <AppText variant="caption" tone="muted">
                  {t('admin.auditEmpty')}
                </AppText>
              </View>
            )}
          </Card>
        </View>
      </ScrollScreen>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  hero: { gap: spacing.lg },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  heroBody: { flex: 1, gap: 2 },
  heroMeta: { flexDirection: 'row', gap: spacing.lg },
  metaItem: { flex: 1, gap: 1 },
  loadCard: { gap: spacing.lg },
  loadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  miniStats: { flexDirection: 'row', alignItems: 'center' },
  miniStat: { flex: 1, alignItems: 'center', gap: 1 },
  miniDivider: { width: StyleSheet.hairlineWidth, height: 26, backgroundColor: palette.border },
  stack: { gap: spacing.lg },
  emptyRow: { padding: spacing.xl },
  auditRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  auditBody: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
