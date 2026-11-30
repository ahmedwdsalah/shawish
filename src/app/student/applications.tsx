import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { IconButton } from '@/components/ui/button';
import { TabScreen } from '@/components/ui/screen';
import { Chip } from '@/components/ui/surfaces';
import { useApplications } from '@/data/queries';
import { useSession } from '@/data/store';
import { spacing } from '@/theme/tokens';

type Filter = 'all' | 'active' | 'completed';

export default function StudentApplicationsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch, isRefetching } = useApplications({ studentId });
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => {
    const all = data ?? [];
    if (filter === 'active') return all.filter((item) => !['accepted', 'rejected', 'closed'].includes(item.application.status));
    if (filter === 'completed') return all.filter((item) => ['accepted', 'rejected', 'closed'].includes(item.application.status));
    return all;
  }, [data, filter]);

  return (
    <TabScreen
      title={t('applications.title')}
      subtitle={t('applications.subtitle')}
      headerRight={<IconButton icon="add" accessibilityLabel={t('applications.newApplication')} onPress={() => router.push('/application/new')} />}
    >
      <View style={styles.chips}>
        <Chip label={t('applications.filterAll')} selected={filter === 'all'} onPress={() => setFilter('all')} count={data?.length ?? 0} />
        <Chip label={t('applications.filterActive')} selected={filter === 'active'} onPress={() => setFilter('active')} />
        <Chip label={t('applications.filterCompleted')} selected={filter === 'completed'} onPress={() => setFilter('completed')} />
      </View>

      <DataList
        data={list}
        keyExtractor={(item) => item.application.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        renderItem={({ item }) => <ApplicationCard item={item} />}
        empty={{
          icon: 'document-text-outline',
          title: t('applications.emptyTitle'),
          body: t('applications.emptyBody'),
          actionLabel: t('applications.newApplication'),
          onAction: () => router.push('/application/new'),
        }}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, flexWrap: 'wrap' },
});
