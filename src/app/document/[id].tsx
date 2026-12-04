import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { DocumentBadge } from '@/components/domain/status';
import { Button, IconButton } from '@/components/ui/button';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { StickyFooter } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Avatar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useReviewDocument, useUploadDocument } from '@/data/mutations';
import { useDocument } from '@/data/queries';
import { usePermissions, useSession } from '@/data/store';
import { formatBytes, formatDate } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { layout, palette, radius, spacing } from '@/theme/tokens';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic'];

export default function DocumentDetailScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { id, upload: uploadRequested } = useLocalSearchParams<{ id: string; upload?: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const dimensions = useWindowDimensions();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const can = usePermissions();
  const { data, isLoading, isError, refetch } = useDocument(id);
  const upload = useUploadDocument();
  const review = useReviewDocument();

  const [actionsOpen, setActionsOpen] = useState(false);
  const [reviewActionsOpen, setReviewActionsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [reason, setReason] = useState('');
  const openedUpload = useRef(false);

  const isStudent = session?.role === 'student';
  const canVerify = can('documents.verify');
  const back = () => router.canGoBack() ? router.back() : router.replace('/');

  const validate = (size: number | undefined, mime: string | undefined) => {
    if (size && size > MAX_BYTES) {
      toast.show(t('documents.fileTooLarge'));
      return false;
    }
    if (mime && !ALLOWED.includes(mime)) {
      toast.show(t('documents.unsupportedType'));
      return false;
    }
    return true;
  };

  const uploadFile = async (input: { name: string; mimeType?: string; size?: number; uri: string }) => {
    if (!data || !validate(input.size, input.mimeType)) return;
    try {
      await upload.mutateAsync({
        documentId: data.document.id,
        studentId: data.document.studentId,
        applicationId: data.document.applicationId,
        kind: data.document.kind,
        title: data.document.title,
        fileName: input.name,
        fileType: input.mimeType ?? 'application/pdf',
        sizeBytes: input.size ?? 900_000,
        localUri: input.uri,
        required: data.document.required,
      });
      setActionsOpen(false);
      setPreviewError(false);
      toast.show(t('documents.replaced'));
    } catch {
      toast.show(t('documents.uploadFailed'));
    }
  };

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true, multiple: false });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      await uploadFile({ name: asset.name, mimeType: asset.mimeType, size: asset.size, uri: asset.uri });
    } catch {
      toast.show(t('documents.uploadFailed'));
    }
  };

  const pickImage = async (source: 'library' | 'camera') => {
    try {
      const permission = source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        toast.show(t('app.forbidden'));
        return;
      }
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.8, mediaTypes: ['images'] })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, mediaTypes: ['images'] });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      await uploadFile({ name: asset.fileName ?? `document-${Date.now()}.jpg`, mimeType: asset.mimeType ?? 'image/jpeg', size: asset.fileSize, uri: asset.uri });
    } catch {
      toast.show(t('documents.uploadFailed'));
    }
  };

  useEffect(() => setPreviewError(false), [data?.document.localUri]);
  useEffect(() => {
    if (uploadRequested === '1' && isStudent && data && !openedUpload.current) {
      openedUpload.current = true;
      setActionsOpen(true);
    }
  }, [uploadRequested, isStudent, data]);

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ListSkeleton rows={4} /></View>
        </SafeAreaView>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
        </SafeAreaView>
      </>
    );
  }

  const { document, student } = data;
  const imageFile = document.fileType.startsWith('image/');
  const isImage = imageFile && Boolean(document.localUri) && !previewError;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
          {canVerify && !isStudent && document.status !== 'missing' ? <IconButton icon="menu" accessibilityLabel={t('common.more')} onPress={() => setReviewActionsOpen(true)} variant="surface" /> : <View style={styles.headerSpacer} />}
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {document.uploadedAt ? (
            isImage ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('documents.preview')} onPress={() => setPreviewOpen(true)} style={styles.imagePreview}>
                <Image source={{ uri: document.localUri }} contentFit="contain" style={styles.previewImage} onError={() => setPreviewError(true)} />
              </Pressable>
            ) : (
              <View style={styles.filePreview}>
                <Reicon name="document-text-outline" size={48} color={palette.textMuted} />
                <AppText variant="caption" tone="muted" numberOfLines={1}>{document.fileName}</AppText>
                <AppText variant="micro" tone="faint">{document.fileType.split('/').pop()?.toUpperCase()} · {formatBytes(document.sizeBytes, locale)}</AppText>
              </View>
            )
          ) : isStudent ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('documents.chooseFile')} onPress={() => setActionsOpen(true)} style={styles.studentEmptyPreview}>
              <Image source={require('../../../assets/student/documents-folder.png')} contentFit="contain" style={styles.studentFolder} accessible={false} />
              <AppText variant="bodyMedium">{t('documents.chooseFile')}</AppText>
            </Pressable>
          ) : null}

          <View style={styles.identity}>
            <View style={styles.identityText}>
              <AppText variant="title" weight="bold">{t(`docKind.${document.kind}`)}</AppText>
              {document.uploadedAt ? <AppText variant="caption" tone="muted" numberOfLines={1}>{document.fileName}</AppText> : null}
            </View>
            <DocumentBadge status={document.status} />
          </View>

          <View style={styles.metadata}>
            <View style={styles.metadataLine}>
              <AppText variant="caption" tone="muted">{t('documents.category')}</AppText>
              <AppText variant="caption">{t(`docKind.${document.kind}`)}</AppText>
            </View>
            <View style={styles.metadataLine}>
              <AppText variant="caption" tone="muted">{t('documents.required')}</AppText>
              <AppText variant="caption">{document.required ? t('common.yes') : t('common.no')}</AppText>
            </View>
            {document.uploadedAt ? (
              <View style={styles.metadataLine}>
                <AppText variant="caption" tone="muted">{t('documents.fileSize')}</AppText>
                <AppText variant="caption">{formatBytes(document.sizeBytes, locale)}</AppText>
              </View>
            ) : null}
            {document.uploadedAt ? (
              <View style={styles.metadataLine}>
                <AppText variant="caption" tone="muted">{t('documents.uploaded')}</AppText>
                <AppText variant="caption">{formatDate(document.uploadedAt, locale, 'medium')}</AppText>
              </View>
            ) : null}
            {document.reviewedAt ? (
              <View style={styles.metadataLine}>
                <AppText variant="caption" tone="muted">{t('documents.reviewer')}</AppText>
                <AppText variant="caption">{formatDate(document.reviewedAt, locale, 'medium')}</AppText>
              </View>
            ) : null}
          </View>

          {document.reviewNote ? (
            <View style={[styles.reviewNote, document.status === 'rejected' && styles.reviewNoteRejected]}>
              <View style={styles.noteHeader}>
                <Reicon name={document.status === 'rejected' ? 'alert-circle-outline' : 'information-circle-outline'} size={18} color={document.status === 'rejected' ? palette.red : palette.blue} />
                <AppText variant="bodyMedium">{t('documents.reviewNote')}</AppText>
              </View>
              <AppText variant="body" tone="muted">{document.reviewNote}</AppText>
            </View>
          ) : null}

          {!isStudent ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`${student.firstName} ${student.lastName}`} onPress={() => router.push(`/people/${student.id}`)} style={styles.ownerRow}>
              <Avatar firstName={student.firstName} lastName={student.lastName} size={36} />
              <View style={styles.ownerText}>
                <AppText variant="bodyMedium">{student.firstName} {student.lastName}</AppText>
                <AppText variant="caption" tone="muted">{t('roles.student')}</AppText>
              </View>
              <Reicon name="chevron-forward" size={16} color={palette.textFaint} />
            </Pressable>
          ) : null}

          {isStudent && document.applicationId ? (
            <Pressable accessibilityRole="button" onPress={() => router.push(`/application/${document.applicationId}`)} style={styles.applicationLink}>
              <AppText variant="label" tone="brand">{t('documents.openApplication')}</AppText>
              <Reicon name="chevron-forward" size={15} color={palette.brand} />
            </Pressable>
          ) : null}
        </ScrollView>

        <StickyFooter style={styles.sticky}>
          {isStudent ? (
            <Button
              label={document.uploadedAt ? t('documents.replaceDocument') : t('documents.chooseFile')}
              icon="cloud-upload-outline"
              onPress={() => setActionsOpen(true)}
              loading={upload.isPending}
              fullWidth
            />
          ) : canVerify ? (
            <View style={styles.reviewActions}>
              <Button
                label={t('documents.approve')}
                icon="checkmark-circle-outline"
                onPress={() => review.mutate({ documentId: document.id, status: 'approved' }, { onSuccess: () => toast.show(t('documents.approved')) })}
                loading={review.isPending}
                disabled={!document.uploadedAt || document.status === 'approved'}
                style={styles.actionButton}
              />
              <Button label={t('documents.reject')} variant="secondary" onPress={() => setReviewOpen(true)} disabled={!document.uploadedAt || document.status === 'rejected' || review.isPending} style={styles.actionButton} />
            </View>
          ) : null}
        </StickyFooter>
      </SafeAreaView>

      <AppSheet visible={actionsOpen} onClose={() => setActionsOpen(false)} title={t('common.upload')}>
        {upload.isPending ? <View style={styles.uploading}><ActivityIndicator color={palette.brand} /><AppText variant="caption" tone="muted">{t('common.uploading')}</AppText></View> : null}
        <Button label={t('documents.chooseFile')} icon="document-outline" variant="secondary" onPress={() => { void pickFile(); }} disabled={upload.isPending} fullWidth />
        <Button label={t('documents.fromLibrary')} icon="images-outline" variant="secondary" onPress={() => { void pickImage('library'); }} disabled={upload.isPending} fullWidth />
        <Button label={t('documents.takePhoto')} icon="camera-outline" variant="secondary" onPress={() => { void pickImage('camera'); }} disabled={upload.isPending} fullWidth />
      </AppSheet>

      <AppSheet visible={reviewActionsOpen} onClose={() => setReviewActionsOpen(false)} title={t('common.more')}>
        <Button label={t('docStatus.missing')} variant="secondary" onPress={() => {
          review.mutate({ documentId: document.id, status: 'missing' }, { onSuccess: () => { setReviewActionsOpen(false); toast.show(t('documents.markedMissing')); } });
        }} loading={review.isPending} fullWidth />
      </AppSheet>

      <AppSheet visible={reviewOpen} onClose={() => setReviewOpen(false)} title={t('documents.rejectTitle')}>
        <Field label={t('documents.reviewNote')} value={reason} onChangeText={setReason} multiline placeholder={t('documents.rejectPlaceholder')} />
        <Button label={t('common.send')} onPress={() => {
          if (!reason.trim()) return;
          review.mutate({ documentId: document.id, status: 'rejected', note: reason.trim() }, {
            onSuccess: () => { setReviewOpen(false); setReason(''); toast.show(t('documents.rejected')); },
          });
        }} loading={review.isPending} fullWidth />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setReviewOpen(false)} fullWidth haptic="none" />
      </AppSheet>

      <AppSheet visible={previewOpen} onClose={() => setPreviewOpen(false)} title={t('documents.preview')}>
        {document.localUri && isImage ? <Image source={{ uri: document.localUri }} contentFit="contain" style={{ width: dimensions.width - spacing.xl * 2, height: dimensions.height * 0.65 }} /> : null}
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  headerSpacer: { width: 36, height: 36 },
  pad: { padding: spacing.xl },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: layout.tabBarClearance, gap: spacing['2xl'] },
  imagePreview: { height: 320, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: palette.surfaceSunken },
  previewImage: { width: '100%', height: '100%' },
  filePreview: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: spacing.md, borderRadius: radius.lg, backgroundColor: palette.surfaceRaised, padding: spacing.xl },
  studentEmptyPreview: { minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderRadius: radius.xl, borderWidth: 1, borderStyle: 'dashed', borderColor: palette.borderStrong, backgroundColor: palette.surface },
  studentFolder: { width: 140, height: 140 },
  identity: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  identityText: { flex: 1, gap: spacing.xs },
  metadata: { gap: spacing.md },
  metadataLine: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  reviewNote: { gap: spacing.sm, padding: spacing.lg, borderRadius: radius.md, backgroundColor: palette.blueWash },
  reviewNoteRejected: { backgroundColor: palette.redWash },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  ownerText: { flex: 1, gap: 2 },
  applicationLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  sticky: { paddingTop: spacing.md },
  reviewActions: { flexDirection: 'row', gap: spacing.md },
  actionButton: { flex: 1 },
  uploading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.md },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
