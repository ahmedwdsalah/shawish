import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useRelativeLabel } from '@/components/domain/cards';
import { Button, IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { Card } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useMarkAllNotificationsRead, useMarkNotificationRead } from '@/data/mutations';
import { useNotifications } from '@/data/queries';
import { useSession } from '@/data/store';
import type { AppNotification } from '@/domain/types';
import { palette, radius, spacing } from '@/theme/tokens';

const kindIcon: Record<AppNotification['kind'], keyof typeof Ionicons.glyphMap> = {
  application: 'document-text-outline',
  document: 'folder-open-outline',
  message: 'chatbubble-ellipses-outline',
  task: 'checkbox-outline',
  appointment: 'calendar-outline',
  system: 'information-circle-outline',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const prefs = useSession((state) => state.prefs);
  const { data, isLoading, isError, refetch, isRefetching } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const list = useMemo(
    () => (data ?? []).filter((notification) => notification.kind === 'system' || prefs[notification.kind]),
    [data, prefs],
  );
  const unread = list.filter((notification) => !notification.read).length;

  return (
    <>
      <Stack.Screen
        options={{
          title: t('notifications.title'),
          headerRight: () => (unread ? <IconButton icon="checkmark-done" accessibilityLabel={t('notifications.markAll')} onPress={() => markAll.mutate()} /> : null),
        }}
      />
      <DataList
        data={list}
        keyExtractor={(item) => item.id}
        query={{ isLoading, isError, isRefetching, refetch }}
        skeletonRows={5}
        padded={false}
        renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.title}
              onPress={() => {
                if (!item.read) markRead.mutate(item.id);
                if (item.href) router.push(item.href as Href);
              }}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.iconWrap, !item.read && styles.iconWrapUnread]}>
                <Ionicons name={kindIcon[item.kind]} size={17} color={item.read ? palette.textMuted : palette.brand} />
              </View>
              <View style={styles.body}>
                <View style={styles.top}>
                  <AppText variant="bodyMedium" numberOfLines={1} style={styles.title}>
                    {item.title}
                  </AppText>
                  <AppText variant="caption" tone="faint">
                    {relative(item.createdAt)}
                  </AppText>
                </View>
                <AppText variant="caption" tone={item.read ? 'faint' : 'muted'} numberOfLines={2}>
                  {item.body}
                </AppText>
              </View>
              {!item.read ? <View style={styles.dot} /> : null}
            </Pressable>
          )}
        separator={StyleSheet.hairlineWidth}
        empty={{ icon: 'notifications-off-outline', title: t('notifications.empty'), body: t('notifications.emptyHint') }}
        footer={
          list.length ? (
            <View style={styles.footer}>
              <Button label={t('notifications.markAll')} variant="ghost" size="sm" onPress={() => markAll.mutate()} disabled={!unread} />
              <AppText variant="caption" tone="faint" align="center">
                {t('settings.pushHint')}
              </AppText>
            </View>
          ) : null
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: palette.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapUnread: { backgroundColor: palette.brandWash },
  body: { flex: 1, gap: 2 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.brand, marginTop: 6 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl + 36 + spacing.lg },
  footer: { paddingVertical: spacing['3xl'], gap: spacing.md, alignItems: 'center' },
});
