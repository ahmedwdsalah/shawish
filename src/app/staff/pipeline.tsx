import { useTranslation } from 'react-i18next';

import { PipelineView } from '@/components/domain/pipeline';
import { TabScreen } from '@/components/ui/screen';
import { useApplications } from '@/data/queries';
import { useSession } from '@/data/store';

export default function StaffPipelineScreen() {
  const { t } = useTranslation();
  const staffId = useSession((state) => state.session?.staffId);
  const { data, isLoading, isError, refetch, isRefetching } = useApplications({ staffId });

  return (
    <TabScreen title={t('staff.pipeline')} subtitle={t('staff.pipelineHint')}>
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

