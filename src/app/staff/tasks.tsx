import { useTranslation } from 'react-i18next';

import { TasksView } from '@/components/domain/tasks-view';
import { TabScreen } from '@/components/ui/screen';

export default function StaffTasksScreen() {
  const { t } = useTranslation();
  return (
    <TabScreen title={t('tasks.title')} subtitle={t('tasks.subtitle')}>
      <TasksView canCreate />
    </TabScreen>
  );
}
