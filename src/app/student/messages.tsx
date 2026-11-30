import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThreadRow } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { TabScreen } from '@/components/ui/screen';
import { Card } from '@/components/ui/surfaces';
import { useThreads } from '@/data/queries';
import { useSession } from '@/data/store';
import { spacing } from '@/theme/tokens';

export default function StudentMessagesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const accountId = useSession((state) => state.session?.userId) ?? '';
  const { data, isLoading, isError, refetch, isRefetching } = useThreads();

  return (
    <TabScreen title={t('messages.title')} subtitle={t('messages.subtitle')}>
      <DataList
        data={data ?? []}
        keyExtractor={(item) => item.thread.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        separator={spacing.md}
        renderItem={({ item }) => (
          <Card padded={false}>
            <ThreadRow item={item} accountId={accountId} onPress={() => router.push(`/chat/${item.thread.id}`)} />
          </Card>
        )}
        empty={{
          icon: 'chatbubble-ellipses-outline',
          title: t('messages.emptyTitle'),
          body: t('messages.emptyBody'),
          actionLabel: t('help.title'),
          onAction: () => router.push('/help'),
        }}
      />
    </TabScreen>
  );
}


