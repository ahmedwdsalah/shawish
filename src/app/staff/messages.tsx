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

export default function StaffMessagesScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const accountId = useSession((state) => state.session?.userId) ?? '';
  const { data, isLoading, isError, refetch } = useThreads();
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (data ?? [])
      .filter((item) => filter === 'all' || item.unread)
      .filter((item) => {
        const student = `${item.student.firstName} ${item.student.lastName}`.toLowerCase();
        const preview = item.lastMessage?.body.toLowerCase() ?? '';
        return !needle || student.includes(needle) || item.thread.subject.toLowerCase().includes(needle) || preview.includes(needle);
      })
      .sort((a, b) => Number(b.unread) - Number(a.unread) || b.thread.lastMessageAt.localeCompare(a.thread.lastMessageAt));
  }, [data, filter, query]);

  const unreadCount = (data ?? []).filter((item) => item.unread).length;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <AppText variant="heading">{t('messages.title')}</AppText>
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
        data={list}
        keyExtractor={(item) => item.thread.id}
        query={{ isLoading, isError, refetch }}
        separator={0}
        renderItem={({ item }) => {
          const studentName = `${item.student.firstName} ${item.student.lastName}`;
          const preview = item.lastMessage?.senderId === accountId ? `${t('messages.you')}: ${item.lastMessage.body}` : item.lastMessage?.body ?? item.thread.subject;
          return (
            <Pressable accessibilityRole="button" accessibilityLabel={`${studentName}, ${item.thread.subject}, ${preview}${item.unread ? `, ${t('messages.unread')}` : ''}`} onPress={() => router.push(`/chat/${item.thread.id}`)} style={({ pressed }) => [styles.thread, item.unread && styles.threadUnread, pressed && styles.pressed]}>
              <Avatar firstName={item.student.firstName} lastName={item.student.lastName} size={46} />
              <View style={styles.threadContent}>
                <View style={styles.threadTop}>
                  <AppText variant="bodyMedium" numberOfLines={1}>{studentName}</AppText>
                  <AppText variant="caption" tone={item.unread ? 'brand' : 'muted'}>{relative(item.thread.lastMessageAt)}</AppText>
                </View>
                <AppText variant="caption" tone={item.unread ? 'default' : 'muted'} numberOfLines={2}>{item.lastMessage ? `${item.thread.subject} · ${preview}` : item.thread.subject}</AppText>
              </View>
              {item.unread ? <View style={styles.unreadDot} /> : null}
            </Pressable>
          );
        }}
        empty={{
          icon: 'chatbubble-ellipses-outline',
          title: query.trim() ? t('common.noResults') : filter === 'unread' ? t('messages.noUnread') : t('messages.emptyTitle'),
          body: query.trim() ? t('common.noResultsHint') : filter === 'all' ? t('messages.emptyBody') : undefined,
          actionLabel: query.trim() ? t('common.reset') : undefined,
          onAction: query.trim() ? () => { setQuery(''); setFilter('all'); } : undefined,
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
  thread: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border, paddingVertical: spacing.md },
  threadUnread: { borderBottomColor: palette.borderStrong },
  threadContent: { flex: 1, gap: 2 },
  threadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.brand, marginStart: spacing.xs },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
