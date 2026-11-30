import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { TaskRow } from '@/components/domain/cards';
import { TaskFormSheet } from '@/components/domain/task-form';
import { DataList } from '@/components/ui/data-list';
import { IconButton } from '@/components/ui/button';
import { Card, Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleTask } from '@/data/mutations';
import { useStudents, useTasks } from '@/data/queries';
import { spacing } from '@/theme/tokens';

type Filter = 'open' | 'all' | 'done';

export function TasksView({ canCreate }: { canCreate: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const toast = useToast();
  const { data, isLoading, isError, refetch, isRefetching } = useTasks();
  const students = useStudents();
  const toggleTask = useToggleTask();
  const [filter, setFilter] = useState<Filter>('open');
  const [sheetOpen, setSheetOpen] = useState(false);

  const list = useMemo(() => {
    const all = data ?? [];
    if (filter === 'open') return all.filter((task) => task.status === 'open');
    if (filter === 'done') return all.filter((task) => task.status === 'done');
    return all;
  }, [data, filter]);

  const openCount = (data ?? []).filter((task) => task.status === 'open').length;
  const doneCount = (data ?? []).filter((task) => task.status === 'done').length;

  const studentName = (studentId?: string) => {
    if (!studentId) return undefined;
    const student = students.data?.find((entry) => entry.student.id === studentId)?.student;
    return student ? `${student.firstName} ${student.lastName}` : undefined;
  };

  return (
    <View style={styles.root}>
      <View style={styles.controls}>
        <View style={styles.chips}>
          <Chip label={t('tasks.filterOpen')} selected={filter === 'open'} onPress={() => setFilter('open')} count={openCount} />
          <Chip label={t('tasks.filterAll')} selected={filter === 'all'} onPress={() => setFilter('all')} count={data?.length ?? 0} />
          <Chip label={t('tasks.filterDone')} selected={filter === 'done'} onPress={() => setFilter('done')} count={doneCount} />
        </View>
        {canCreate ? <IconButton icon="add" accessibilityLabel={t('tasks.newTask')} onPress={() => setSheetOpen(true)} variant="surface" size={34} iconSize={18} /> : null}
      </View>

      <DataList
        data={list}
        keyExtractor={(item) => item.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        skeletonRows={5}
        separator={spacing.md}
        renderItem={({ item }) => (
          <Card padded={false}>
            <TaskRow
              task={item}
              showStudent={studentName(item.studentId)}
              onToggle={() =>
                toggleTask.mutate(item.id, {
                  onSuccess: () => toast.show(item.status === 'open' ? t('tasks.completed') : t('tasks.open')),
                })
              }
              onPress={item.studentId && canCreate ? () => router.push(`/people/${item.studentId}`) : undefined}
            />
          </Card>
        )}
        empty={{
          icon: 'checkbox-outline',
          title: filter === 'done' ? t('tasks.emptyDone') : t('tasks.emptyOpen'),
          body: filter === 'done' ? undefined : t('tasks.emptyOpenHint'),
          actionLabel: canCreate ? t('tasks.newTask') : undefined,
          onAction: canCreate ? () => setSheetOpen(true) : undefined,
        }}
        header={
          list.length ? (
            <AppText variant="caption" tone="faint" style={styles.count}>
              {list.length}
            </AppText>
          ) : null
        }
      />

      {canCreate ? <TaskFormSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap', flex: 1 },
  count: { paddingBottom: spacing.md },
});
