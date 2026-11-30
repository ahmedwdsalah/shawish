import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityCard } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { TabScreen } from '@/components/ui/screen';
import { Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleSavedUniversity } from '@/data/mutations';
import { usePrograms, useSavedUniversities, useUniversities } from '@/data/queries';
import { useSession } from '@/data/store';
import type { Destination, University } from '@/domain/types';
import { layout, spacing } from '@/theme/tokens';

type Filter = 'all' | Destination | 'saved';

export default function UniversitiesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();
  const studentId = useSession((state) => state.session?.studentId);
  const universities = useUniversities();
  const programs = usePrograms();
  const saved = useSavedUniversities();
  const toggleSaved = useToggleSavedUniversity();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const savedIds = useMemo(() => new Set((saved.data ?? []).map((university) => university.id)), [saved.data]);

  const data = useMemo(() => {
    const list = universities.data ?? [];
    const needle = query.trim().toLowerCase();
    const matchingUniversityIds = new Set(
      (programs.data ?? [])
        .filter((program) => program.name.toLowerCase().includes(needle) || program.nameAr.toLowerCase().includes(needle))
        .map((program) => program.universityId),
    );
    return list.filter((university) => {
      if (filter === 'saved' && !savedIds.has(university.id)) return false;
      if ((filter === 'turkiye' || filter === 'northern-cyprus') && university.destination !== filter) return false;
      if (!needle) return true;
      return (
        university.name.toLowerCase().includes(needle) ||
        university.nameAr.includes(query.trim()) ||
        university.city.toLowerCase().includes(needle) ||
        university.country.toLowerCase().includes(needle) ||
        matchingUniversityIds.has(university.id)
      );
    });
  }, [universities.data, programs.data, savedIds, filter, query]);

  const onToggleSave = (university: University) => {
    if (!studentId) return;
    toggleSaved.mutate({ studentId, universityId: university.id });
  };

  const savedCount = saved.data?.length ?? 0;

  return (
    <TabScreen
      title={t('universities.title')}
      subtitle={t('universities.subtitle')}
      headerRight={
        <>
          <Chip label={`${savedCount}`} icon="bookmark-outline" onPress={() => router.push('/saved')} />
        </>
      }
    >
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder={t('universities.searchPlaceholder')} />
        <View style={styles.chips}>
          <Chip label={t('common.all')} selected={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label={t('universities.destinations.turkiye')} selected={filter === 'turkiye'} onPress={() => setFilter('turkiye')} />
          <Chip
            label={t('universities.destinations.northern-cyprus')}
            selected={filter === 'northern-cyprus'}
            onPress={() => setFilter('northern-cyprus')}
          />
          <Chip label={t('universities.saved')} selected={filter === 'saved'} onPress={() => setFilter('saved')} count={savedCount} />
        </View>
      </View>

      <DataList
        data={data}
        keyExtractor={(item) => item.id}
        query={{
          isLoading: universities.isLoading || (Boolean(query.trim()) && programs.isLoading),
          isError: universities.isError || (Boolean(query.trim()) && programs.isError),
          isRefetching: universities.isRefetching || programs.isRefetching,
          refetch: () => {
            void universities.refetch();
            void programs.refetch();
            void saved.refetch();
          },
        }}
        renderItem={({ item }) => (
          <UniversityCard
            university={item}
            saved={savedIds.has(item.id)}
            onPress={() => router.push(`/university/${item.id}`)}
            onToggleSave={() => onToggleSave(item)}
          />
        )}
        empty={
          filter === 'northern-cyprus'
            ? {
                icon: 'map-outline',
                title: t('universities.emptyDestinationTitle'),
                body: t('universities.emptyDestinationBody'),
                actionLabel: t('messages.requestAppointment'),
                onAction: () => router.push('/help'),
              }
            : {
                icon: 'search-outline',
                title: t('universities.noResults'),
                body: t('universities.noResultsHint'),
                actionLabel: t('common.reset'),
                onAction: () => {
                  setQuery('');
                  setFilter('all');
                },
              }
        }
        footer={
          <View style={styles.footer}>
            <AppText variant="caption" tone="faint" align="center">
              {t('universities.catalogNote')}
            </AppText>
            {data.length ? (
              <AppText variant="caption" tone="faint" align="center">
                {t('common.of')} {data.length}
              </AppText>
            ) : null}
          </View>
        }
      />
      {savedCount >= 2 ? (
        <View style={styles.compareBar} pointerEvents="box-none">
          <Chip label={t('universities.compare')} icon="git-compare-outline" onPress={() => router.push('/compare')} selected />
        </View>
      ) : null}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  controls: { paddingHorizontal: spacing.xl, gap: spacing.lg, paddingBottom: spacing.lg },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  footer: { paddingVertical: spacing['3xl'], gap: spacing.sm },
  compareBar: { position: 'absolute', bottom: layout.tabBarClearance, alignSelf: 'center' },
});
