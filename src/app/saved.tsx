import { Stack, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityCard } from '@/components/domain/cards';
import { IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { useSavedUniversities } from '@/data/queries';
import { spacing } from '@/theme/tokens';

export default function SavedUniversitiesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isRefetching } = useSavedUniversities();

  return (
    <>
      <Stack.Screen
        options={{
          title: t('universities.savedTitle'),
          headerRight: () => (data && data.length >= 2 ? <IconButton icon="git-compare-outline" accessibilityLabel={t('universities.compare')} onPress={() => router.push('/compare')} /> : null),
        }}
      />
      <DataList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        skeletonRows={3}
        contentStyle={{ paddingTop: spacing.lg }}
        renderItem={({ item }) => <UniversityCard university={item} saved onPress={() => router.push(`/university/${item.id}`)} />}
        empty={{
          icon: 'bookmark-outline',
          title: t('universities.savedEmpty'),
          body: t('universities.catalogNote'),
          actionLabel: t('home.browseUniversities'),
          onAction: () => router.push('/student/universities'),
        }}
        footer={
          (data?.length ?? 0) >= 2 ? (
            <View style={styles.footer}>
              <IconButton icon="git-compare-outline" accessibilityLabel={t('universities.compare')} onPress={() => router.push('/compare')} variant="surface" />
            </View>
          ) : null
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  footer: { paddingVertical: spacing['3xl'], alignItems: 'center' },
});
