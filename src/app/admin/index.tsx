import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard, useRelativeLabel } from '@/components/domain/cards';
import { useWorkflow } from '@/components/domain/status';
import { BarList } from '@/components/ui/charts';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen, TabScreen } from '@/components/ui/screen';
import { Avatar, Card, Chip, KpiTile, ProgressBar, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useAdminHome } from '@/data/queries';
import { percent } from '@/lib/format';
import { palette, spacing } from '@/theme/tokens';

export default function AdminOverviewScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const { label, tone } = useWorkflow();
  const { data, isLoading, isError, refetch } = useAdminHome();
  const refreshControl = usePullRefresh(refetch);

  return (
    <TabScreen title={t('admin.title')} subtitle={t('admin.subtitle')}>
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : isError ? (
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      ) : data ? (
        <ScrollScreen
          refreshControl={refreshControl}
        >
          <View style={styles.kpiGrid}>
            <KpiTile label={t('admin.kpiStudents')} value={data.kpis.activeStudents} icon="people-outline" onPress={() => router.push('/admin/people')} />
            <KpiTile label={t('admin.kpiApplications')} value={data.kpis.openApplications} icon="funnel-outline" onPress={() => router.push('/admin/pipeline')} />
          </View>
          <View style={styles.kpiGrid}>
            <KpiTile label={t('admin.kpiOffers')} value={data.kpis.offers} tone="brand" icon="ribbon-outline" onPress={() => router.push('/admin/pipeline')} />
            <KpiTile label={t('admin.kpiDocuments')} value={data.kpis.documentsToVerify} icon="document-text-outline" onPress={() => router.push('/admin/pipeline')} />
          </View>
          <View style={styles.kpiGrid}>
            <KpiTile label={t('admin.kpiAwaiting')} value={data.kpis.awaitingDocuments} icon="hourglass-outline" />
            <KpiTile label={t('admin.kpiOverdue')} value={data.kpis.overdueTasks} icon="alarm-outline" />
          </View>

          <Card style={styles.funnelCard}>
            <SectionHeader title={t('admin.funnel')} meta={t('admin.funnelHint')} />
            <BarList
              items={data.funnel
                .filter((entry) => entry.count > 0)
                .map((entry) => ({
                  key: entry.status,
                  label: label(entry.status),
                  value: entry.count,
                  tone: tone(entry.status) === 'brand' ? palette.brand : palette.slate,
                }))}
            />
            <View style={styles.legendRow}>
              {data.funnel
                .filter((entry) => entry.count > 0)
                .slice(0, 4)
                .map((entry) => (
                  <Chip
                    key={entry.status}
                    label={label(entry.status)}
                    count={entry.count}
                    onPress={() => router.push('/admin/pipeline')}
                    selected={false}
                  />
                ))}
            </View>
          </Card>

          <View>
            <SectionHeader title={t('admin.attention')} meta={t('admin.attentionHint')} actionLabel={t('home.openPipeline')} onAction={() => router.push('/admin/pipeline')} />
            <View style={styles.stack}>
              {data.attention.length ? (
                data.attention.slice(0, 3).map((item) => <ApplicationCard key={item.application.id} item={item} showStudent />)
              ) : (
                <EmptyState icon="checkmark-circle-outline" title={t('staff.queueEmpty')} compact />
              )}
            </View>
          </View>

          <View>
            <SectionHeader title={t('admin.workload')} meta={t('admin.workloadHint')} actionLabel={t('nav.people')} onAction={() => router.push('/admin/people')} />
            <Card style={styles.workloadCard}>
              {data.workload.map((row) => {
                const load = percent(row.activeCases, row.capacity);
                return (
                  <View key={row.staff.id} style={styles.workloadRow}>
                    <Avatar firstName={row.staff.firstName} lastName={row.staff.lastName} size={32} />
                    <View style={styles.workloadBody}>
                      <View style={styles.workloadTop}>
                        <AppText variant="caption" numberOfLines={1} style={styles.workloadName}>
                          {row.staff.firstName} {row.staff.lastName}
                        </AppText>
                        <AppText variant="caption" tone={load > 85 ? 'danger' : 'faint'}>
                          {row.activeCases}/{row.capacity}
                        </AppText>
                      </View>
                      <ProgressBar value={load} height={4} tone={load > 85 ? palette.red : palette.brand} />
                    </View>
                    <AppText variant="caption" tone="faint">
                      {row.openTasks}
                    </AppText>
                  </View>
                );
              })}
            </Card>
          </View>

          <View>
            <SectionHeader title={t('admin.activity')} actionLabel={t('admin.audit')} onAction={() => router.push('/config/audit')} />
            <Card padded={false}>
              {data.recentActivity.slice(0, 6).map((event, index) => (
                <View key={event.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.activityRow}>
                    <View style={styles.activityDot} />
                    <View style={styles.activityBody}>
                      <AppText variant="caption" numberOfLines={1}>
                        {event.action}
                      </AppText>
                      <AppText variant="caption" tone="faint" numberOfLines={1}>
                        {event.actorName} · {relative(event.at)}
                        {event.detail ? ` · ${event.detail}` : ''}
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
  kpiGrid: { flexDirection: 'row', gap: spacing.lg },
  funnelCard: { gap: spacing.lg },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stack: { gap: spacing.lg },
  workloadCard: { gap: spacing.lg },
  workloadRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  workloadBody: { flex: 1, gap: 5 },
  workloadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  workloadName: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  activityDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: palette.brand },
  activityBody: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
