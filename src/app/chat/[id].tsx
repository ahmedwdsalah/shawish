import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardChatScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/ui/surfaces';
import { AppSheet } from '@/components/ui/sheet';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Button, IconButton } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useMarkThreadRead, useSendMessage } from '@/data/mutations';
import { useStudentDocuments, useThread } from '@/data/queries';
import { useSession } from '@/data/store';
import type { Message } from '@/domain/types';
import { formatDate, formatTime } from '@/lib/format';
import { useIsRTL, useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function ChatScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const isRTL = useIsRTL();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const isStudent = session?.role === 'student';
  const { data, isLoading, isError, refetch } = useThread(id);
  const studentId = session?.role === 'student' ? session.studentId : data?.student.id;
  const { data: documents } = useStudentDocuments(studentId);
  const sendMessage = useSendMessage();
  const markRead = useMarkThreadRead();
  const listRef = useRef<FlashListRef<Message>>(null);
  const markedRef = useRef<string | null>(null);
  const [draft, setDraft] = useState('');
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<Message['attachment']>();
  const accountId = session?.userId ?? '';
  const attachableDocuments = (documents ?? []).filter((document) => Boolean(document.localUri) && document.status !== 'missing');

  useEffect(() => {
    if (!data || !accountId || markedRef.current === data.thread.id) return;
    markedRef.current = data.thread.id;
    markRead.mutate({ threadId: data.thread.id, accountId });
  }, [data, accountId, markRead]);

  useEffect(() => {
    if (!data?.messages.length) return undefined;
    const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(timer);
  }, [data?.messages.length]);

  const send = () => {
    if ((!draft.trim() && !pendingAttachment) || !data || sendMessage.isPending) return;
    const body = draft.trim() || pendingAttachment?.name || '';
    sendMessage.mutate({ threadId: data.thread.id, body, attachment: pendingAttachment }, {
      onSuccess: () => {
        setDraft('');
        setPendingAttachment(undefined);
        requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
      },
      onError: () => toast.show(t('messages.sendFailed')),
    });
  };

  const title = data ? (session?.role === 'student' ? `${data.staff?.firstName ?? ''} ${data.staff?.lastName ?? ''}`.trim() : `${data.student.firstName} ${data.student.lastName}`) : t('messages.title');

  return (
    <>
      <Stack.Screen
        options={{
          title: title || t('messages.title'),
          headerRight: () => data && session?.role !== 'student' ? (
            <IconButton icon="person-outline" accessibilityLabel={t('messages.openStudent')} onPress={() => router.push(`/people/${data.student.id}`)} />
          ) : null,
        }}
      />
      <View style={styles.root}>
        {isLoading ? (
          <View style={styles.pad}><ListSkeleton rows={5} /></View>
        ) : isError || !data ? (
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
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
              const next = data.messages[index + 1];
              const showDate = !previous || new Date(previous.createdAt).toDateString() !== new Date(item.createdAt).toDateString();
              const showAvatar = !mine && (!previous || previous.senderId !== item.senderId || showDate);
              const showTime = !next || next.senderId !== item.senderId || new Date(next.createdAt).toDateString() !== new Date(item.createdAt).toDateString();
              const body = item.attachment && item.body === item.attachment.name ? '' : item.body;
              const attachmentDocument = item.attachment?.documentId ? documents?.find((document) => document.id === item.attachment?.documentId) : undefined;
              const otherName = session?.role === 'student' ? data.staff?.firstName : data.student.firstName;
              const otherLastName = session?.role === 'student' ? data.staff?.lastName : data.student.lastName;

              return (
                <View>
                  {showDate ? <AppText variant="caption" tone="muted" align="center" style={styles.dateLabel}>{formatDate(item.createdAt, locale, 'long')}</AppText> : null}
                  <View style={[styles.messageRow, mine && styles.messageRowMine]}>
                    {showAvatar ? <Avatar firstName={otherName} lastName={otherLastName} size={28} /> : null}
                    <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther, isStudent && styles.studentBubble, !showAvatar && !mine && styles.bubbleIndented]}>
                      {body ? <AppText variant="body" style={styles.messageText}>{body}</AppText> : null}
                      {item.attachment ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${t('messages.attachment')}: ${item.attachment.name}`}
                          disabled={!item.attachment.documentId}
                          onPress={() => item.attachment?.documentId && router.push(`/document/${item.attachment.documentId}`)}
                          style={({ pressed }) => [styles.attachment, isStudent && styles.studentAttachment, pressed && styles.pressed]}
                        >
                          {attachmentDocument?.localUri && attachmentDocument.fileType.startsWith('image/') ? (
                            <Image source={{ uri: attachmentDocument.localUri }} contentFit="cover" style={[styles.attachmentImage, isStudent && styles.studentAttachmentImage]} accessible={false} />
                          ) : <Reicon name={item.attachment.kind === 'image' ? 'image-outline' : 'document-text-outline'} size={18} color={palette.text} />}
                          <View style={styles.attachmentText}>
                            <AppText variant="caption" weight="semibold" color={palette.text} numberOfLines={1}>{item.attachment.name}</AppText>
                            <AppText variant="micro" color={palette.textMuted}>{t('messages.attachment')}</AppText>
                          </View>
                          {item.attachment.documentId ? <Reicon name="chevron-forward" size={14} color={palette.textMuted} /> : null}
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                  {showTime ? <AppText variant="micro" tone="muted" align={mine ? 'end' : 'start'} style={[styles.timeLabel, !mine && styles.timeLabelOther]}>{formatTime(item.createdAt, locale)}</AppText> : null}
                </View>
              );
            }}
            ListEmptyComponent={<View style={styles.empty}><AppText variant="body" tone="muted">{t('messages.noMessages')}</AppText></View>}
            ListHeaderComponent={<View style={styles.subject}><AppText variant="caption" tone="muted" align="center">{data.thread.subject}</AppText></View>}
          />
        )}

        {pendingAttachment ? (
          <View style={styles.attachmentDraft}>
            <Reicon name={pendingAttachment.kind === 'image' ? 'image-outline' : 'document-text-outline'} size={18} color={palette.textMuted} />
            <AppText variant="caption" numberOfLines={1} style={styles.attachmentDraftName}>{pendingAttachment.name}</AppText>
            <IconButton icon="close" accessibilityLabel={t('common.remove')} size={30} iconSize={15} onPress={() => setPendingAttachment(undefined)} />
          </View>
        ) : null}

        <KeyboardStickyView offset={{ closed: 0, opened: Math.max(0, insets.bottom - spacing.md) }}>
          <View style={[styles.composer, isStudent && styles.studentComposer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
            <IconButton icon="document-attach-outline" accessibilityLabel={t('messages.attachment')} onPress={() => setAttachmentOpen(true)} />
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={t('messages.composer')}
              placeholderTextColor={palette.textFaint}
              selectionColor={palette.brand}
              multiline
              accessibilityLabel={t('messages.composerHint')}
              style={[styles.input, isStudent && styles.studentInput, { textAlign: isRTL ? 'right' : 'left' }]}
              onSubmitEditing={send}
              returnKeyType="send"
              submitBehavior="submit"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('messages.send')}
              accessibilityState={{ disabled: (!draft.trim() && !pendingAttachment) || sendMessage.isPending, busy: sendMessage.isPending }}
              disabled={(!draft.trim() && !pendingAttachment) || sendMessage.isPending}
              onPress={send}
              style={[styles.sendButton, { opacity: draft.trim() || pendingAttachment ? 1 : 0.4 }]}
            >
              <Reicon name="arrow-forward" size={18} color={palette.textInverse} />
            </Pressable>
          </View>
        </KeyboardStickyView>
      </View>

      <AppSheet visible={attachmentOpen} onClose={() => setAttachmentOpen(false)} title={t('messages.attachment')}>
        {attachableDocuments.length ? attachableDocuments.map((document) => (
          <Pressable key={document.id} accessibilityRole="button" accessibilityLabel={`${document.title}, ${t(`docStatus.${document.status}`)}`} onPress={() => {
            setPendingAttachment({ name: document.fileName, kind: document.fileType.startsWith('image/') ? 'image' : 'document', documentId: document.id });
            setAttachmentOpen(false);
          }} style={({ pressed }) => [styles.documentOption, pressed && styles.pressed]}>
            <Reicon name={document.fileType.startsWith('image/') ? 'image-outline' : 'document-text-outline'} size={20} color={palette.textMuted} />
            <View style={styles.documentOptionText}>
              <AppText variant="bodyMedium" numberOfLines={1}>{document.title}</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>{document.fileName}</AppText>
            </View>
            <Reicon name="chevron-forward" size={16} color={palette.textFaint} />
          </Pressable>
        )) : (
          <View style={styles.noDocuments}>
            <AppText variant="body" tone="muted">{t('messages.noAttachments')}</AppText>
            <Button
              label={session?.role === 'student' ? t('documents.title') : t('messages.openStudent')}
              variant="secondary"
              onPress={() => {
                setAttachmentOpen(false);
                if (session?.role === 'student') router.push('/student/documents');
                else if (data) router.push(`/people/${data.student.id}`);
              }}
              fullWidth
            />
          </View>
        )}
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ink },
  pad: { padding: spacing.xl },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing['3xl'] },
  subject: { paddingBottom: spacing.lg },
  dateLabel: { paddingVertical: spacing.lg },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginBottom: 2 },
  messageRowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '84%', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.lg, gap: spacing.sm },
  bubbleMine: { backgroundColor: palette.brandWash, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(30,215,96,0.4)' },
  bubbleOther: { backgroundColor: palette.surfaceRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
  studentBubble: { borderRadius: 20, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, borderWidth: 0 },
  bubbleIndented: { marginStart: 28 + spacing.sm },
  messageText: { fontSize: 15, lineHeight: 21 },
  attachment: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minWidth: 180, maxWidth: 260, padding: spacing.sm, borderRadius: radius.md, backgroundColor: 'rgba(0,0,0,0.08)' },
  attachmentImage: { width: 44, height: 44, borderRadius: radius.sm },
  studentAttachment: { borderRadius: 14, padding: spacing.md, backgroundColor: palette.surface },
  studentAttachmentImage: { width: 70, height: 70, borderRadius: 10 },
  attachmentText: { flex: 1, gap: 1 },
  timeLabel: { marginBottom: spacing.md, paddingHorizontal: 2 },
  timeLabelOther: { marginStart: 28 + spacing.sm },
  empty: { alignItems: 'center', paddingVertical: spacing['5xl'] },
  attachmentDraft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginHorizontal: spacing.xl, marginBottom: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.md, backgroundColor: palette.surfaceRaised },
  attachmentDraftName: { flex: 1 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, backgroundColor: palette.inkRaised },
  studentComposer: { borderTopWidth: 0, paddingTop: spacing.lg },
  input: { flex: 1, minHeight: 40, maxHeight: 120, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.pill, backgroundColor: palette.input, color: palette.text, fontSize: 14 },
  studentInput: { minHeight: 46, paddingHorizontal: spacing.xl, fontSize: 15 },
  sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: palette.text, alignItems: 'center', justifyContent: 'center' },
  documentOption: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  documentOptionText: { flex: 1, gap: 2 },
  noDocuments: { gap: spacing.lg, paddingVertical: spacing.xl },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
