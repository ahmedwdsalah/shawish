import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Stack } from 'expo-router';

import { TasksView } from '@/components/domain/tasks-view';
import { usePermissions } from '@/data/store';

export default function TasksScreen() {
  const { t } = useTranslation();
  const can = usePermissions();
  return (
    <>
      <Stack.Screen options={{ title: t('tasks.title') }} />
      <View style={{ flex: 1 }}>
        <TasksView canCreate={can('tasks.manage')} />
      </View>
    </>
  );
}
