import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { DocumentRow } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { TabScreen } from '@/components/ui/screen';
import { Card, Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useStudentDocuments } from '@/data/queries';
import { useSession } from '@/data/store';
import { spacing } from '@/theme/tokens';

type Filter = 'all' | 'action' | 'approved';

export default function StudentDocumentsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch, isRefetching } = useStudentDocuments(studentId);
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => {
    const all = data ?? [];
    if (filter === 'action') return all.filter((document) => document.status === 'missing' || document.status === 'rejected');
    if (filter === 'approved') return all.filter((document) => document.status === 'approved');
    return all;
  }, [data, filter]);

  const actionCount = (data ?? []).filter((document) => document.status === 'missing' || document.status === 'rejected').length;
  const required = (data ?? []).filter((document) => document.required);
  const approved = required.filter((document) => document.status === 'approved').length;

  return (
    <TabScreen title={t('documents.title')} subtitle={t('documents.subtitle')}>
      <View style={styles.headerBlock}>
        <Card style={styles.summary}>
          <View style={styles.summaryRow}>
            <AppText variant="label" tone="muted">
              {t('documents.required')}
            </AppText>
            <AppText variant="label">
              {approved} / {required.length}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" tone={actionCount ? 'brand' : 'faint'} style={styles.summaryText}>
              {actionCount ? t('documents.missingBody') : t('documents.allClear')}
            </AppText>
          </View>
        </Card>
        <View style={styles.chips}>
          <Chip label={t('documents.filterAll')} selected={filter === 'all'} onPress={() => setFilter('all')} count={data?.length ?? 0} />
          <Chip label={t('documents.filterAction')} selected={filter === 'action'} onPress={() => setFilter('action')} count={actionCount} />
          <Chip label={t('documents.filterApproved')} selected={filter === 'approved'} onPress={() => setFilter('approved')} />
        </View>
      </View>

      <DataList
        data={list}
        keyExtractor={(item) => item.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        skeletonRows={5}
        renderItem={({ item }) => (
          <Card padded={false}>
            <DocumentRow document={item} onPress={() => router.push(`/document/${item.id}`)} />
          </Card>
        )}
        separator={spacing.md}
        empty={{
          icon: 'folder-open-outline',
          title: t('documents.noDocuments'),
          body: data?.length ? t('common.noResultsHint') : t('documents.noDocumentsHint'),
          actionLabel: t('help.title'),
          onAction: () => router.push('/help'),
        }}
        footer={
          list.length ? (
            <View style={styles.footer}>
              <AppText variant="caption" tone="faint" align="center">
                {t('documents.pickerHint')}
              </AppText>
            </View>
          ) : null
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  headerBlock: { paddingHorizontal: spacing.xl, gap: spacing.lg, paddingBottom: spacing.lg },
  summary: { gap: spacing.sm },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  summaryText: { flex: 1 },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  footer: { paddingVertical: spacing['3xl'] },
});
