import { Ionicons } from '@expo/vector-icons';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardChatScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/ui/surfaces';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { IconButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useMarkThreadRead, useSendMessage } from '@/data/mutations';
import { useThread } from '@/data/queries';
import { useSession } from '@/data/store';
import type { Message } from '@/domain/types';
import { formatDate, formatTime } from '@/lib/format';
import { useIsRTL, useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const isRTL = useIsRTL();
  const insets = useSafeAreaInsets();
  const session = useSession((state) => state.session);
  const { data, isLoading, isError, refetch } = useThread(id);
  const sendMessage = useSendMessage();
  const markRead = useMarkThreadRead();
  const listRef = useRef<FlashListRef<Message>>(null);
  const markedRef = useRef<string | null>(null);
  const [draft, setDraft] = useState('');

  const accountId = session?.userId ?? '';

  useEffect(() => {
    if (!data || !accountId) return;
    if (markedRef.current === data.thread.id) return;
    markedRef.current = data.thread.id;
    markRead.mutate({ threadId: data.thread.id, accountId });
  }, [data, accountId, markRead]);

  useEffect(() => {
    if (data?.messages.length) {
      const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [data?.messages.length]);

  const send = () => {
    if (!draft.trim() || !data) return;
    const body = draft.trim();
    setDraft('');
    sendMessage.mutate(
      { threadId: data.thread.id, body },
      { onSuccess: () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80) },
    );
  };

  const title = data ? (session?.role === 'student' ? `${data.staff?.firstName ?? ''} ${data.staff?.lastName ?? ''}`.trim() : `${data.student.firstName} ${data.student.lastName}`) : t('messages.title');

  return (
    <>
      <Stack.Screen
        options={{
          title: title || t('messages.title'),
          headerRight: () =>
            data && session?.role !== 'student' ? (
              <IconButton icon="person-outline" accessibilityLabel={t('messages.openStudent')} onPress={() => router.push(`/people/${data.student.id}`)} />
            ) : null,
        }}
      />
      <View style={styles.root}>
        {isLoading ? (
          <View style={styles.pad}>
            <ListSkeleton rows={5} />
          </View>
        ) : isError || !data ? (
          <View style={styles.pad}>
            <ErrorState onRetry={() => { void refetch(); }} />
          </View>
        ) : (
          <FlashList
            ref={listRef}
            data={data.messages}
            renderScrollComponent={(props) => <KeyboardChatScrollView {...props} offset={Math.max(0, insets.bottom - spacing.md)} keyboardLiftBehavior="whenAtEnd" />}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              const mine = item.senderId === accountId;
              const previous = data.messages[index - 1];
              const showDate = !previous || new Date(previous.createdAt).toDateString() !== new Date(item.createdAt).toDateString();
              return (
                <View>
                  {showDate ? (
                    <AppText variant="caption" tone="faint" align="center" style={styles.dateLabel}>
                      {formatDate(item.createdAt, locale, 'long')}
                    </AppText>
                  ) : null}
                  <View style={[styles.bubbleRow, mine ? styles.bubbleRowMine : styles.bubbleRowOther]}>
                    {!mine ? <Avatar firstName={session?.role === 'student' ? data.staff?.firstName : data.student.firstName} lastName={session?.role === 'student' ? data.staff?.lastName : data.student.lastName} size={26} /> : null}
                    <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
                      <AppText variant="body" style={styles.bubbleText}>
                        {item.body}
                      </AppText>
                      {item.attachment ? (
                        <View style={styles.attachment}>
                          <Ionicons name="document-text-outline" size={14} color={palette.text} />
                          <AppText variant="caption" numberOfLines={1} style={styles.attachmentName}>
                            {item.attachment.name}
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <AppText variant="micro" tone="faint" align={mine ? 'end' : 'start'} style={styles.timeLabel}>
                    {formatTime(item.createdAt, locale)}
                  </AppText>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <AppText variant="caption" tone="muted">
                  {t('messages.noMessages')}
                </AppText>
              </View>
            }
            ListHeaderComponent={
              <View style={styles.subject}>
                <AppText variant="caption" tone="faint" align="center">
                  {data.thread.subject}
                </AppText>
              </View>
            }
          />
        )}

        <KeyboardStickyView offset={{ closed: 0, opened: Math.max(0, insets.bottom - spacing.md) }}>
          <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={t('messages.composer')}
              placeholderTextColor={palette.textFaint}
              selectionColor={palette.brand}
              multiline
              accessibilityLabel={t('messages.composerHint')}
              style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
              onSubmitEditing={send}
              returnKeyType="send"
              submitBehavior="submit"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('messages.send')}
              accessibilityState={{ disabled: !draft.trim() || sendMessage.isPending }}
              disabled={!draft.trim() || sendMessage.isPending}
              onPress={send}
              style={[styles.sendButton, { opacity: draft.trim() ? 1 : 0.4 }]}
            >
              <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={18} color={palette.brandInk} />
            </Pressable>
          </View>
        </KeyboardStickyView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ink },
  pad: { padding: spacing.xl },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing['3xl'] },
  subject: { paddingBottom: spacing.lg },
  dateLabel: { paddingVertical: spacing.lg },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginBottom: 2 },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubbleRowOther: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.lg },
  bubbleMine: { backgroundColor: palette.brandWash, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(30,215,96,0.4)' },
  bubbleOther: { backgroundColor: palette.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
  bubbleText: { fontSize: 15, lineHeight: 21 },
  attachment: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, padding: spacing.sm, borderRadius: radius.xs, backgroundColor: palette.surfaceSunken },
  attachmentName: { flex: 1 },
  timeLabel: { marginBottom: spacing.md, paddingHorizontal: 2 },
  empty: { alignItems: 'center', paddingVertical: spacing['5xl'] },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.border,
    backgroundColor: palette.inkRaised,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 0,
    backgroundColor: palette.input,
    color: palette.text,
    fontSize: 14,
  },
  sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
