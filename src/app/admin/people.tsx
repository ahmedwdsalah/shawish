import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { StudentRow } from '@/components/domain/cards';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { TabScreen } from '@/components/ui/screen';
import { Avatar, Card, Chip, ListRow, ProgressBar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useStaffDirectory, useStudents } from '@/data/queries';
import { percent } from '@/lib/format';
import { palette, spacing } from '@/theme/tokens';

type Mode = 'staff' | 'students';

export default function AdminPeopleScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>('staff');
  const [query, setQuery] = useState('');
  const staff = useStaffDirectory();
  const students = useStudents();

  const staffList = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (staff.data ?? []).filter(
      (member) => !needle || `${member.firstName} ${member.lastName}`.toLowerCase().includes(needle) || member.title.toLowerCase().includes(needle),
    );
  }, [staff.data, query]);

  const studentList = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (students.data ?? []).filter(
      (item) =>
        !needle ||
        `${item.student.firstName} ${item.student.lastName}`.toLowerCase().includes(needle) ||
        item.student.nationality.toLowerCase().includes(needle) ||
        item.student.email.toLowerCase().includes(needle),
    );
  }, [students.data, query]);

  const loading = mode === 'staff' ? staff.isLoading : students.isLoading;
  const error = mode === 'staff' ? staff.isError : students.isError;
  const refetch = mode === 'staff' ? staff.refetch : students.refetch;

  return (
    <TabScreen title={t('admin.people')} subtitle={t('staff.subtitle')}>
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder={t('staff.searchPlaceholder')} />
        <View style={styles.chips}>
          <Chip label={t('admin.staffTab')} selected={mode === 'staff'} onPress={() => setMode('staff')} count={staff.data?.length ?? 0} />
          <Chip label={t('admin.studentsTab')} selected={mode === 'students'} onPress={() => setMode('students')} count={students.data?.length ?? 0} />
        </View>
      </View>

      {mode === 'staff' ? (
        <DataList
          data={staffList}
          keyExtractor={(item) => item.id}
          query={{ isLoading: loading, isError: error, refetch }}
          skeletonRows={5}
          separator={spacing.md}
          empty={{ icon: 'people-outline', title: t('staff.noStudents'), body: t('staff.noStudentsHint') }}
          renderItem={({ item }) => {
            const load = percent(item.activeCases, item.capacity);
            return (
              <Card padded={false}>
                <ListRow
                  title={`${item.firstName} ${item.lastName}`}
                  subtitle={item.title}
                  meta={`${t('staff.studentsCount', { count: item.studentCount })} · ${t('admin.office')}: ${item.office}`}
                  leading={<Avatar firstName={item.firstName} lastName={item.lastName} size={40} />}
                  onPress={() => router.push(`/team/${item.id}`)}
                  trailing={
                    <View style={styles.loadCell}>
                      <AppText variant="caption" tone={load > 85 ? 'danger' : 'faint'}>
                        {item.activeCases}/{item.capacity}
                      </AppText>
                      <View style={styles.loadBar}>
                        <ProgressBar value={load} height={4} tone={load > 85 ? palette.red : palette.brand} />
                      </View>
                    </View>
                  }
                />
              </Card>
            );
          }}
        />
      ) : (
        <DataList
          data={studentList}
          keyExtractor={(item) => item.student.id}
          query={{ isLoading: loading, isError: error, refetch }}
          skeletonRows={5}
          separator={spacing.md}
          renderItem={({ item }) => (
            <Card padded={false}>
              <StudentRow item={item} onPress={() => router.push(`/people/${item.student.id}`)} />
            </Card>
          )}
          empty={{ icon: 'people-outline', title: t('staff.noStudents'), body: t('staff.noStudentsHint') }}
        />
      )}
    </TabScreen>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  controls: { paddingHorizontal: spacing.xl, gap: spacing.lg, paddingBottom: spacing.lg },
  chips: { flexDirection: 'row', gap: spacing.md },
  loadCell: { gap: 4, alignItems: 'flex-end', width: 64 },
  loadBar: { alignSelf: 'stretch' },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
