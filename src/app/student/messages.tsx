import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { useRelativeLabel } from '@/components/domain/cards';
import { Avatar } from '@/components/ui/surfaces';
import { DataList } from '@/components/ui/data-list';
import { SearchBar } from '@/components/ui/form';
import { AppText } from '@/components/ui/text';
import { useThreads } from '@/data/queries';
import { useSession } from '@/data/store';
import { palette, radius, spacing } from '@/theme/tokens';

type InboxFilter = 'all' | 'unread';

export default function StudentMessagesScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const accountId = useSession((state) => state.session?.userId) ?? '';
  const { data, isLoading, isError, refetch } = useThreads();
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (data ?? []).filter((item) => {
      if (filter === 'unread' && !item.unread) return false;
      const participant = item.student.userId === accountId ? item.staff : item.student;
      const name = `${participant?.firstName ?? ''} ${participant?.lastName ?? ''}`.trim().toLowerCase();
      const snippet = item.lastMessage?.body.toLowerCase() ?? '';
      return !needle || name.includes(needle) || item.thread.subject.toLowerCase().includes(needle) || snippet.includes(needle);
    });
  }, [data, accountId, filter, query]);

  const unreadCount = (data ?? []).filter((item) => item.unread).length;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <AppText variant="display">{t('messages.title')}</AppText>
        {unreadCount ? <AppText variant="label" tone="brand">{unreadCount} · {t('messages.unread')}</AppText> : null}
      </View>
      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder={t('messages.searchPlaceholder')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'all' }} onPress={() => setFilter('all')} style={[styles.filter, filter === 'all' && styles.filterSelected]}>
            <AppText variant="label" color={filter === 'all' ? palette.textInverse : palette.textMuted}>{t('common.all')}</AppText>
          </Pressable>
          <Pressable accessibilityRole="tab" accessibilityState={{ selected: filter === 'unread' }} onPress={() => setFilter('unread')} style={[styles.filter, filter === 'unread' && styles.filterSelected]}>
            <AppText variant="label" color={filter === 'unread' ? palette.textInverse : palette.textMuted}>{t('messages.unread')}</AppText>
            {unreadCount ? <AppText variant="micro" color={filter === 'unread' ? palette.textInverse : palette.textFaint}>{unreadCount}</AppText> : null}
          </Pressable>
        </ScrollView>
      </View>
      <DataList
        data={rows}
        keyExtractor={(item) => item.thread.id}
        query={{ isLoading, isError, refetch }}
        separator={0}
        renderItem={({ item }) => {
          const participant = item.student.userId === accountId ? item.staff : item.student;
          const participantName = `${participant?.firstName ?? t('roles.staff')} ${participant?.lastName ?? ''}`.trim();
          const body = item.lastMessage?.body ?? item.thread.subject;
          const snippet = item.lastMessage?.senderId === accountId ? `${t('messages.you')}: ${body}` : body;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${participantName}, ${item.thread.subject}, ${snippet}${item.unread ? `, ${t('messages.unread')}` : ''}`}
              onPress={() => router.push(`/chat/${item.thread.id}`)}
              style={({ pressed }) => [styles.thread, pressed && styles.pressed]}
            >
              <Avatar firstName={participant?.firstName ?? t('roles.staff')} lastName={participant?.lastName} size={56} />
              <View style={styles.threadContent}>
                <View style={styles.threadTop}>
                  <AppText variant="bodyMedium" numberOfLines={1} style={styles.threadSubject}>{item.thread.subject}</AppText>
                  <AppText variant="caption" tone={item.unread ? 'brand' : 'muted'}>{relative(item.thread.lastMessageAt)}</AppText>
                </View>
                <AppText variant="caption" tone="muted" numberOfLines={1}>{participantName}</AppText>
                <AppText variant="caption" tone={item.unread ? 'default' : 'muted'} numberOfLines={2}>{snippet}</AppText>
              </View>
              {item.unread ? <View style={styles.unreadDot} /> : null}
            </Pressable>
          );
        }}
        empty={{
          icon: 'chatbubble-ellipses-outline',
          title: query.trim() ? t('common.noResults') : filter === 'unread' ? t('messages.noUnread') : t('messages.emptyTitle'),
          body: query.trim() ? t('common.noResultsHint') : filter === 'all' ? t('messages.emptyBody') : undefined,
          actionLabel: query.trim() ? t('common.reset') : filter === 'all' ? t('help.title') : undefined,
          onAction: query.trim() ? () => { setQuery(''); setFilter('all'); } : filter === 'all' ? () => router.push('/help') : undefined,
        }}
        contentStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  controls: { gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  filters: { gap: spacing.sm },
  filter: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.pill, backgroundColor: palette.surfaceRaised },
  filterSelected: { backgroundColor: palette.text },
  list: { paddingTop: spacing.xs },
  thread: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border, paddingVertical: spacing.lg },
  threadContent: { flex: 1, gap: 4 },
  threadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  threadSubject: { flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.brand, marginStart: spacing.xs },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
