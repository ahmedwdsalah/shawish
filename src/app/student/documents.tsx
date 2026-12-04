import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';

import { Reicon } from '@/components/ui/icon';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { AppText } from '@/components/ui/text';
import { ProgressBar } from '@/components/ui/surfaces';
import { IconButton } from '@/components/ui/button';
import { useStudentDocuments } from '@/data/queries';
import { useSession } from '@/data/store';
import type { DocumentRecord } from '@/domain/types';
import { palette, radius, spacing } from '@/theme/tokens';

type Filter = 'all' | 'action' | 'approved';

function DocumentItem({ document, onOpen, onUpload }: { document: DocumentRecord; onOpen: () => void; onUpload: () => void }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const needsAction = document.status === 'missing' || document.status === 'rejected';
  const isImage = Boolean(document.localUri && document.fileType.startsWith('image/'));
  const label = t(`docKind.${document.kind}`);

  return (
    <View style={styles.documentRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${t(`docStatus.${document.status}`)}`} onPress={onOpen} style={({ pressed }) => [styles.documentMain, pressed && styles.pressed]}>
        {isImage ? (
          <Image source={{ uri: document.localUri }} contentFit="cover" style={styles.thumbnail} accessible={false} />
        ) : (
          <View style={[styles.fileMark, needsAction && styles.fileMarkMissing]}>
            <Reicon name={document.kind === 'passport' ? 'id-card-outline' : document.kind === 'photo' ? 'image-outline' : document.fileType === 'application/pdf' ? 'document-outline' : 'document-text-outline'} size={28} color={needsAction ? palette.brand : palette.textMuted} />
          </View>
        )}
        <View style={styles.documentText}>
          <AppText variant="bodyMedium" numberOfLines={1}>{label}</AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {t(`docStatus.${document.status}`)}
          </AppText>
        </View>
      </Pressable>
      {needsAction ? (
        <IconButton icon="cloud-upload-outline" accessibilityLabel={document.status === 'rejected' ? t('documents.replaceDocument') : t('documents.chooseFile')} variant="surface" onPress={onUpload} />
      ) : document.status === 'approved' ? (
        <Reicon name="checkmark-circle" size={20} color={palette.green} />
      ) : (
        <AppText variant="caption" tone="muted" numberOfLines={1}>{t(`docStatus.${document.status}`)}</AppText>
      )}
    </View>
  );
}

export default function StudentDocumentsScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch } = useStudentDocuments(studentId);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const all = data ?? [];
    const needle = query.trim().toLowerCase();
    return all.filter((document) => {
      if (filter === 'action' && document.status !== 'missing' && document.status !== 'rejected') return false;
      if (filter === 'approved' && document.status !== 'approved') return false;
      return !needle || document.title.toLowerCase().includes(needle) || document.fileName.toLowerCase().includes(needle) || t(`docKind.${document.kind}`).toLowerCase().includes(needle);
    });
  }, [data, filter, query, t]);

  const actionCount = (data ?? []).filter((document) => document.status === 'missing' || document.status === 'rejected').length;
  const required = (data ?? []).filter((document) => document.required);
  const approved = required.filter((document) => document.status === 'approved').length;
  const completion = required.length ? Math.round((approved / required.length) * 100) : 0;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <AppText variant="display">{t('documents.title')}</AppText>
        {actionCount ? <AppText variant="label" tone="brand">{actionCount} {t('documents.filterAction')}</AppText> : null}
      </View>
      <DataList
        data={list}
        keyExtractor={(item) => item.id}
        numColumns={2}
        extraData={[filter, query]}
        query={{ isLoading, isError, refetch }}
        header={(
          <View style={styles.controls}>
            <View style={styles.progressSummary}>
              <View style={styles.progressCopy}>
                <AppText variant="display" weight="bold">{'\u2066'}{approved} / {required.length}{'\u2069'}</AppText>
                <AppText variant="caption" tone="muted">{t('documents.required')}</AppText>
                <ProgressBar value={completion} height={4} />
                <AppText variant="caption" color={actionCount ? palette.brand : palette.textMuted}>
                  {actionCount ? `${actionCount} · ${t('documents.filterAction')}` : t('documents.allClear')}
                </AppText>
              </View>
              <Image source={require('../../../assets/student/documents-folder.png')} contentFit="contain" style={styles.folderArt} accessible={false} />
            </View>
            <SearchBar value={query} onChangeText={setQuery} placeholder={t('documents.searchPlaceholder')} />
            <View style={styles.filters}>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'all' }} onPress={() => setFilter('all')} style={[styles.filter, filter === 'all' && styles.filterSelected]}>
                <AppText variant="label" color={filter === 'all' ? palette.textInverse : palette.textMuted}>{t('documents.filterAll')}</AppText>
              </Pressable>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'action' }} onPress={() => setFilter('action')} style={[styles.filter, filter === 'action' && styles.filterSelected]}>
                <AppText variant="label" color={filter === 'action' ? palette.textInverse : palette.textMuted}>{t('documents.filterAction')}</AppText>
                {actionCount ? <AppText variant="micro" color={filter === 'action' ? palette.textInverse : palette.textFaint}>{actionCount}</AppText> : null}
              </Pressable>
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'approved' }} onPress={() => setFilter('approved')} style={[styles.filter, filter === 'approved' && styles.filterSelected]}>
                <AppText variant="label" color={filter === 'approved' ? palette.textInverse : palette.textMuted}>{t('documents.filterApproved')}</AppText>
              </Pressable>
            </View>
          </View>
        )}
        renderItem={({ item }) => <DocumentItem document={item} onOpen={() => router.push(`/document/${item.id}`)} onUpload={() => router.push(`/document/${item.id}?upload=1`)} />}
        empty={{
          icon: 'folder-open-outline',
          title: data?.length ? t('common.noResults') : t('documents.noDocuments'),
          body: data?.length ? t('common.noResultsHint') : t('documents.noDocumentsHint'),
          actionLabel: data?.length ? t('common.reset') : t('help.title'),
          onAction: () => { if (data?.length) { setFilter('all'); setQuery(''); } else router.push('/help'); },
        }}
        separator={0}
        contentStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm },
  controls: { gap: spacing.lg, paddingBottom: spacing.xl },
  progressSummary: { flexDirection: 'row', alignItems: 'center', minHeight: 140, padding: spacing.xl, borderRadius: radius.xl, backgroundColor: palette.surface },
  progressCopy: { flex: 1, gap: spacing.sm },
  folderArt: { width: 120, height: 110 },
  progressLine: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  filters: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filter: { height: 36, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: palette.surfaceRaised },
  filterSelected: { backgroundColor: palette.text },
  list: { paddingTop: spacing.md },
  documentRow: { flex: 1, minHeight: 222, marginHorizontal: spacing.xs, marginBottom: spacing.md, padding: spacing.md, borderRadius: radius.xl, backgroundColor: palette.surface, alignItems: 'flex-end', gap: spacing.sm },
  documentMain: { alignSelf: 'stretch', flex: 1, gap: spacing.md },
  thumbnail: { width: '100%', height: 112, borderRadius: radius.md, backgroundColor: palette.surfaceRaised },
  fileMark: { width: '100%', height: 112, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: palette.surfaceRaised },
  fileMarkMissing: { borderWidth: 1, borderStyle: 'dashed', borderColor: palette.brand },
  documentText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
