import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard } from '@/components/domain/cards';
import { useWorkflow } from '@/components/domain/status';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { Chip } from '@/components/ui/surfaces';
import type { ApplicationSummary } from '@/data/repository';
import type { ApplicationStatusKey } from '@/domain/types';
import { spacing } from '@/theme/tokens';

export function PipelineView({
  data,
  isLoading,
  isError,
  isRefetching,
  onRefresh,
  emptyTitle,
  emptyBody,
  showSearch = true,
}: {
  data: ApplicationSummary[];
  isLoading: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRefresh: () => void;
  emptyTitle: string;
  emptyBody: string;
  showSearch?: boolean;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const { activeStatuses, label } = useWorkflow();
  const [status, setStatus] = useState<ApplicationStatusKey | 'all'>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map = new Map<ApplicationStatusKey, number>();
    data.forEach((item) => map.set(item.application.status, (map.get(item.application.status) ?? 0) + 1));
    return map;
  }, [data]);

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.filter((item) => {
      if (status !== 'all' && item.application.status !== status) return false;
      if (!needle) return true;
      return (
        `${item.student.firstName} ${item.student.lastName}`.toLowerCase().includes(needle) ||
        item.student.email.toLowerCase().includes(needle) ||
        item.student.nationality.toLowerCase().includes(needle) ||
        item.university.name.toLowerCase().includes(needle) ||
        item.university.nameAr.toLowerCase().includes(needle) ||
        item.program.name.toLowerCase().includes(needle) ||
        item.program.nameAr.toLowerCase().includes(needle) ||
        item.application.code.toLowerCase().includes(needle)
      );
    });
  }, [data, status, query]);

  return (
    <View style={styles.root}>
      {showSearch ? (
        <View style={styles.searchWrap}>
          <SearchBar value={query} onChangeText={setQuery} placeholder={t('staff.searchPlaceholder')} />
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
        <Chip label={t('common.all')} selected={status === 'all'} onPress={() => setStatus('all')} count={data.length} />
        {activeStatuses.map((entry) => (
          <Chip
            key={entry.key}
            label={label(entry.key)}
            selected={status === entry.key}
            onPress={() => setStatus(status === entry.key ? 'all' : entry.key)}
            count={counts.get(entry.key) ?? 0}
          />
        ))}
      </ScrollView>

      <DataList
        data={list}
        keyExtractor={(item) => item.application.id}
        query={{ isLoading, isError, isRefetching, refetch: onRefresh }}
        renderItem={({ item }) => <ApplicationCard item={item} showStudent />}
        empty={{
          icon: 'funnel-outline',
          title: emptyTitle,
          body: emptyBody,
          actionLabel: status !== 'all' ? t('common.reset') : undefined,
          onAction: status !== 'all' ? () => setStatus('all') : undefined,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchWrap: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  chipScroll: { flexGrow: 0 },
  chips: { paddingHorizontal: spacing.xl, gap: spacing.md, paddingBottom: spacing.lg, alignItems: 'center' },
});
