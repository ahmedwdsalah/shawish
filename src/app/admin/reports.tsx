import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useWorkflow } from '@/components/domain/status';
import { BarList, RingStat, SplitBar } from '@/components/ui/charts';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen, TabScreen } from '@/components/ui/screen';
import { Card, KpiTile, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useAdminHome, useApplications } from '@/data/queries';
import { percent } from '@/lib/format';
import { palette, spacing } from '@/theme/tokens';

export default function AdminReportsScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { label } = useWorkflow();
  const home = useAdminHome();
  const refreshControl = usePullRefresh(home.refetch);
  const applications = useApplications({});

  const all = applications.data ?? [];
  const submitted = all.filter((item) => item.application.status !== 'draft');
  const offered = all.filter((item) => ['offer', 'accepted'].includes(item.application.status));
  const conversion = percent(offered.length, submitted.length || 1);

  return (
    <TabScreen title={t('admin.reports')} subtitle={t('admin.reportsHint')}>
      {home.isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : home.isError ? (
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void home.refetch(); }} />
        </View>
      ) : home.data ? (
        <ScrollScreen
          refreshControl={refreshControl}
        >
          <View style={styles.kpiGrid}>
            <KpiTile label={t('admin.totalApplications')} value={all.length} icon="documents-outline" />
            <KpiTile label={t('admin.kpiOffers')} value={offered.length} tone="brand" icon="ribbon-outline" />
          </View>

          <Card style={styles.conversionCard}>
            <View style={styles.conversionBody}>
              <SectionHeader title={t('admin.conversion')} meta={t('admin.conversionHint')} style={styles.noMargin} />
              <AppText variant="display" weight="bold" color={palette.brand}>
                {conversion}%
              </AppText>
              <AppText variant="caption" tone="muted">
                {offered.length} / {submitted.length}
              </AppText>
            </View>
            <RingStat value={conversion} label={`${conversion}%`} size={92} />
          </Card>

          <Card style={styles.block}>
            <SectionHeader title={t('admin.byUniversity')} />
            <BarList
              items={home.data.universitySplit.map((row) => ({
                key: row.university.id,
                label: row.university.shortName,
                value: row.count,
              }))}
            />
          </Card>

          <Card style={styles.block}>
            <SectionHeader title={t('admin.byStatus')} />
            <SplitBar
              segments={home.data.funnel
                .filter((entry) => entry.count > 0)
                .map((entry, index) => ({
                  key: entry.status,
                  label: label(entry.status),
                  value: entry.count,
                  tone: [palette.brand, palette.blue, palette.violet, palette.teal, palette.green, palette.red, palette.slate][index % 7],
                }))}
            />
          </Card>

          <Card style={styles.block}>
            <SectionHeader title={t('admin.byIntake')} />
            <BarList items={home.data.intakeSplit.map((row) => ({ key: row.intake, label: row.intake, value: row.count }))} tone={palette.teal} />
          </Card>

          <Card style={styles.block}>
            <SectionHeader title={t('admin.workload')} meta={t('admin.workloadHint')} />
            <BarList
              items={home.data.workload.map((row) => ({
                key: row.staff.id,
                label: `${row.staff.firstName} ${row.staff.lastName.charAt(0)}.`,
                value: row.activeCases,
                tone: row.activeCases / row.capacity > 0.85 ? palette.red : palette.brand,
              }))}
            />
          </Card>
        </ScrollScreen>
      ) : null}
    </TabScreen>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  kpiGrid: { flexDirection: 'row', gap: spacing.lg },
  conversionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  conversionBody: { flex: 1, gap: spacing.xs },
  noMargin: { marginBottom: 0 },
  block: { gap: spacing.lg },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
