import { useTranslation } from 'react-i18next';

import { PipelineView } from '@/components/domain/pipeline';
import { TabScreen } from '@/components/ui/screen';
import { useApplications } from '@/data/queries';

export default function AdminPipelineScreen() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isRefetching } = useApplications({});

  return (
    <TabScreen title={t('staff.pipeline')} subtitle={t('staff.allApplications')}>
      <PipelineView
        data={data ?? []}
        isLoading={isLoading}
        isError={isError}
        isRefetching={isRefetching}
        onRefresh={() => { void refetch(); }}
        emptyTitle={t('applications.noApplicationsStaff')}
        emptyBody={t('applications.noApplicationsStaffHint')}
      />
    </TabScreen>
  );
}
