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
import { Button } from '@/components/ui/button';
import { useStudentDocuments } from '@/data/queries';
import { useSession } from '@/data/store';
import type { DocumentRecord } from '@/domain/types';
import { palette, radius, spacing } from '@/theme/tokens';

type Filter = 'all' | 'action' | 'approved';

function DocumentItem({ document, onOpen, onUpload }: { document: DocumentRecord; onOpen: () => void; onUpload: () => void }) {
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
          <View style={styles.fileMark}>
            <Reicon name={document.fileType === 'application/pdf' ? 'document-outline' : document.kind === 'passport' ? 'id-card-outline' : 'document-text-outline'} size={22} color={needsAction ? palette.brand : palette.textMuted} />
          </View>
        )}
        <View style={styles.documentText}>
          <AppText variant="bodyMedium" numberOfLines={1}>{label}</AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {document.localUri ? `${document.fileName} · ${t(`docStatus.${document.status}`)}` : document.required ? t('common.required') : t('common.optional')}
          </AppText>
        </View>
      </Pressable>
      {needsAction ? (
        <Button label={document.status === 'rejected' ? t('documents.replaceDocument') : t('documents.chooseFile')} size="sm" variant="secondary" onPress={onUpload} />
      ) : document.status === 'approved' ? (
        <Reicon name="checkmark-circle" size={20} color={palette.green} />
      ) : (
        <AppText variant="caption" tone="muted" numberOfLines={1}>{t(`docStatus.${document.status}`)}</AppText>
      )}
    </View>
  );
}

export default function StudentDocumentsScreen() {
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
        <AppText variant="heading">{t('documents.title')}</AppText>
        {actionCount ? <AppText variant="label" tone="brand">{actionCount} {t('documents.filterAction')}</AppText> : null}
      </View>
      <DataList
        data={list}
        keyExtractor={(item) => item.id}
        extraData={[filter, query]}
        query={{ isLoading, isError, refetch }}
        header={(
          <View style={styles.controls}>
            <View style={styles.progressSummary}>
              <View style={styles.progressLine}>
                <AppText variant="bodyMedium">{approved} / {required.length}</AppText>
                <AppText variant="caption" tone="muted">{t('documents.required')}</AppText>
              </View>
              <ProgressBar value={completion} height={3} />
              <AppText variant="caption" color={actionCount ? palette.brand : palette.textMuted}>
                {actionCount ? t('documents.missingBody') : t('documents.allClear')}
              </AppText>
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
        renderItem={({ item }) => <DocumentItem document={item} onOpen={() => router.push(`/document/${item.id}`)} onUpload={() => router.push(`/document/${item.id}`)} />}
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

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.sm },
  controls: { gap: spacing.lg, paddingBottom: spacing.xl },
  progressSummary: { gap: spacing.sm },
  progressLine: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  filters: { flexDirection: 'row', gap: spacing.sm },
  filter: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: palette.surfaceRaised },
  filterSelected: { backgroundColor: '#FFFFFF' },
  list: { paddingTop: spacing.md },
  documentRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border, paddingVertical: spacing.md },
  documentMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumbnail: { width: 52, height: 58, borderRadius: radius.sm, backgroundColor: palette.surfaceRaised },
  fileMark: { width: 52, height: 58, alignItems: 'center', justifyContent: 'center' },
  documentText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.75 },
});
