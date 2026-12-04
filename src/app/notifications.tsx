import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack, useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useRelativeLabel } from '@/components/domain/cards';
import { IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useMarkAllNotificationsRead, useMarkNotificationRead } from '@/data/mutations';
import { useNotifications } from '@/data/queries';
import { useSession } from '@/data/store';
import type { AppNotification } from '@/domain/types';
import { palette, spacing } from '@/theme/tokens';

const kindIcon: Record<AppNotification['kind'], keyof typeof Reicon.glyphMap> = {
  application: 'document-text-outline',
  document: 'folder-open-outline',
  message: 'chatbubble-ellipses-outline',
  task: 'checkbox-outline',
  appointment: 'calendar-outline',
  system: 'information-circle-outline',
};

export default function NotificationsScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const prefs = useSession((state) => state.prefs);
  const isStudent = useSession((state) => state.session?.role === 'student');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data, isLoading, isError, refetch } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const notifications = useMemo(
    () => (data ?? []).filter((notification) => notification.kind === 'system' || prefs[notification.kind]),
    [data, prefs],
  );
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  const visible = useMemo(
    () => (unreadOnly ? notifications.filter((notification) => !notification.read) : notifications),
    [notifications, unreadOnly],
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: t('notifications.title'),
          headerRight: () =>
            unreadCount ? (
              <IconButton
                icon="checkmark-done"
                accessibilityLabel={t('notifications.markAll')}
                onPress={() => markAll.mutate()}
                disabled={markAll.isPending}
              />
            ) : null,
        }}
      />
      <DataList
        data={visible}
        keyExtractor={(item) => item.id}
        query={{ isLoading, isError, refetch }}
        skeletonRows={5}
        padded={false}
        header={
          <View style={styles.filterBar}>
            <Chip
              label={t('common.all')}
              count={notifications.length}
              selected={!unreadOnly}
              onPress={() => setUnreadOnly(false)}
            />
            <Chip
              label={t('messages.unread')}
              count={unreadCount}
              selected={unreadOnly}
              onPress={() => setUnreadOnly(true)}
            />
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.title}
            accessibilityHint={item.href ? t('notifications.openUpdate') : undefined}
            onPress={() => {
              if (!item.read) markRead.mutate(item.id);
              if (item.href) router.push(item.href as Href);
            }}
            style={({ pressed }) => [styles.row, isStudent && styles.studentRow, pressed && styles.pressed]}
          >
            <View style={[styles.kindIcon, isStudent && styles.studentKindIcon]}>
              <Reicon name={kindIcon[item.kind]} size={19} color={item.read ? palette.textMuted : palette.brand} />
            </View>
            <View style={styles.body}>
              <View style={styles.titleLine}>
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
            {!item.read ? <View style={styles.unreadDot} /> : null}
          </Pressable>
        )}
        separator={StyleSheet.hairlineWidth}
        empty={{
          icon: 'notifications-off-outline',
          title: unreadOnly ? t('notifications.emptyUnread') : t('notifications.empty'),
          body: unreadOnly ? undefined : t('notifications.emptyHint'),
        }}
      />
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  filterBar: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  pressed: { opacity: 0.65 },
  kindIcon: { width: 26, alignItems: 'center', paddingTop: 1 },
  studentRow: { paddingVertical: spacing.xl },
  studentKindIcon: { width: 42, height: 42, paddingTop: 0, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surfaceRaised },
  body: { flex: 1, gap: spacing.xs },
  titleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  title: { flex: 1 },
  unreadDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.brand, marginTop: 7 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
