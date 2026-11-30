import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { StudentRow } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { TabScreen } from '@/components/ui/screen';
import { Card, Chip } from '@/components/ui/surfaces';
import { useStudents } from '@/data/queries';
import { useSession } from '@/data/store';
import { spacing } from '@/theme/tokens';

type Mode = 'mine' | 'all' | 'unassigned';

export default function StaffStudentsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const staffId = useSession((state) => state.session?.staffId);
  const { data, isLoading, isError, refetch, isRefetching } = useStudents();
  const [mode, setMode] = useState<Mode>('mine');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const all = data ?? [];
    const needle = query.trim().toLowerCase();
    return all.filter((item) => {
      if (mode === 'mine' && item.student.assignedStaffId !== staffId) return false;
      if (mode === 'unassigned' && item.student.assignedStaffId) return false;
      if (!needle) return true;
      return (
        `${item.student.firstName} ${item.student.lastName}`.toLowerCase().includes(needle) ||
        item.student.email.toLowerCase().includes(needle) ||
        item.student.nationality.toLowerCase().includes(needle) ||
        item.student.city.toLowerCase().includes(needle)
      );
    });
  }, [data, mode, query, staffId]);

  const mineCount = (data ?? []).filter((item) => item.student.assignedStaffId === staffId).length;
  const unassignedCount = (data ?? []).filter((item) => !item.student.assignedStaffId).length;

  return (
    <TabScreen title={t('staff.title')} subtitle={t('staff.subtitle')}>
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder={t('staff.searchPlaceholder')} />
        <View style={styles.chips}>
          <Chip label={t('staff.myStudents')} selected={mode === 'mine'} onPress={() => setMode('mine')} count={mineCount} />
          <Chip label={t('staff.allStudents')} selected={mode === 'all'} onPress={() => setMode('all')} count={data?.length ?? 0} />
          <Chip label={t('staff.unassigned')} selected={mode === 'unassigned'} onPress={() => setMode('unassigned')} count={unassignedCount} />
        </View>
      </View>

      <DataList
        data={list}
        keyExtractor={(item) => item.student.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        skeletonRows={5}
        separator={spacing.md}
        renderItem={({ item }) => (
          <Card padded={false}>
            <StudentRow item={item} onPress={() => router.push(`/people/${item.student.id}`)} />
          </Card>
        )}
        empty={{
          icon: 'people-outline',
          title: t('staff.noStudents'),
          body: t('staff.noStudentsHint'),
          actionLabel: mode !== 'all' ? t('staff.allStudents') : undefined,
          onAction: mode !== 'all' ? () => setMode('all') : undefined,
        }}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  controls: { paddingHorizontal: spacing.xl, gap: spacing.lg, paddingBottom: spacing.lg },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
});
