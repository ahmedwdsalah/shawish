import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { DocumentBadge } from '@/components/domain/status';
import { Button } from '@/components/ui/button';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Card, Divider, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useReviewDocument, useUploadDocument } from '@/data/mutations';
import { useDocument } from '@/data/queries';
import { usePermissions, useSession } from '@/data/store';
import { formatBytes, formatDate } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic'];

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const can = usePermissions();
  const { data, isLoading, isError, refetch } = useDocument(id);
  const upload = useUploadDocument();
  const review = useReviewDocument();

  const [actionsOpen, setActionsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reason, setReason] = useState('');

  const isStudent = session?.role === 'student';
  const canVerify = can('documents.verify');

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

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    if (!validate(asset.size, asset.mimeType)) return;
    if (!data) return;
    await upload.mutateAsync({
      documentId: data.document.id,
      studentId: data.document.studentId,
      applicationId: data.document.applicationId,
      kind: data.document.kind,
      title: data.document.title,
      fileName: asset.name,
      fileType: asset.mimeType ?? 'application/pdf',
      sizeBytes: asset.size ?? 900_000,
      localUri: asset.uri,
      required: data.document.required,
    });
    setActionsOpen(false);
    toast.show(t('documents.replaced'));
  };

  const pickImage = async (source: 'library' | 'camera') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      toast.show(t('app.forbidden'));
      return;
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.8, mediaTypes: ['images'] })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, mediaTypes: ['images'] });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    if (!validate(asset.fileSize, asset.mimeType ?? 'image/jpeg')) return;
    if (!data) return;
    const fileName = asset.fileName ?? `document-${Date.now()}.jpg`;
    await upload.mutateAsync({
      documentId: data.document.id,
      studentId: data.document.studentId,
      applicationId: data.document.applicationId,
      kind: data.document.kind,
      title: data.document.title,
      fileName,
      fileType: asset.mimeType ?? 'image/jpeg',
      sizeBytes: asset.fileSize ?? 800_000,
      localUri: asset.uri,
      required: data.document.required,
    });
    setActionsOpen(false);
    toast.show(t('documents.replaced'));
  };

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('documents.title') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={4} />
        </View>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('documents.title') }} />
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      </>
    );
  }

  const { document, student } = data;

  return (
    <>
      <Stack.Screen options={{ title: document.title }} />
      <ScrollScreen>
        <Card style={styles.statusCard}>
          <View style={styles.statusTop}>
            <View style={styles.iconWrap}>
              <Ionicons
                name={document.kind === 'photo' ? 'image-outline' : document.kind === 'passport' ? 'id-card-outline' : 'document-text-outline'}
                size={22}
                color={palette.brand}
              />
            </View>
            <View style={styles.statusBody}>
              <AppText variant="heading" numberOfLines={2}>
                {document.title}
              </AppText>
              {document.uploadedAt ? (
                <AppText variant="caption" tone="muted">
                  {document.fileName}
                </AppText>
              ) : null}
            </View>
            <DocumentBadge status={document.status} />
          </View>
          <Divider />
          <View style={styles.infoRow}>
            <AppText variant="caption" tone="muted">
              {t('documents.category')}
            </AppText>
            <AppText variant="caption">{t(`docKind.${document.kind}`)}</AppText>
          </View>
          {document.uploadedAt ? (
            <View style={styles.infoRow}>
              <AppText variant="caption" tone="muted">
                {t('documents.fileSize')}
              </AppText>
              <AppText variant="caption">{formatBytes(document.sizeBytes, locale).replace(' ', '\u00a0')}</AppText>
            </View>
          ) : null}
          <View style={styles.infoRow}>
            <AppText variant="caption" tone="muted">
              {t('documents.required')}
            </AppText>
            <AppText variant="caption">{document.required ? t('common.yes') : t('common.no')}</AppText>
          </View>
          {document.uploadedAt ? (
            <View style={styles.infoRow}>
              <AppText variant="caption" tone="muted">
                {t('documents.uploaded')}
              </AppText>
              <AppText variant="caption">{formatDate(document.uploadedAt, locale, 'medium')}</AppText>
            </View>
          ) : null}
          {document.reviewedAt ? (
            <View style={styles.infoRow}>
              <AppText variant="caption" tone="muted">
                {t('documents.reviewer')}
              </AppText>
              <AppText variant="caption">{formatDate(document.reviewedAt, locale, 'medium')}</AppText>
            </View>
          ) : null}
        </Card>

        {document.reviewNote ? (
          <Card style={[styles.noteCard, document.status === 'rejected' ? styles.noteDanger : styles.noteInfo]}>
            <View style={styles.noteHeader}>
              <Ionicons
                name={document.status === 'rejected' ? 'alert-circle-outline' : 'information-circle-outline'}
                size={16}
                color={document.status === 'rejected' ? palette.red : palette.blue}
              />
              <AppText variant="label" tone={document.status === 'rejected' ? 'danger' : 'info'}>
                {t('documents.reviewNote')}
              </AppText>
            </View>
            <AppText variant="caption" tone="default">
              {document.reviewNote}
            </AppText>
          </Card>
        ) : null}

        {document.uploadedAt ? <Card style={styles.previewCard}>
          <SectionHeader title={t('documents.preview')} />
          <View style={styles.previewBox}>
            <Ionicons name="document-attach-outline" size={30} color={palette.textFaint} />
            <AppText variant="caption" tone="faint" align="center" style={styles.previewText}>
              {t('documents.previewUnavailable')}
            </AppText>
          </View>
        </Card> : null}

        <View style={styles.ownerRow}>
          <AppText variant="caption" tone="faint">
            {t('roles.student')}
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push(isStudent ? '/settings' : `/people/${student.id}`)}>
            <AppText variant="label" tone="brand">
              {student.firstName} {student.lastName}
            </AppText>
          </Pressable>
        </View>

        {isStudent ? (
          <View style={styles.actions}>
            <Button
              label={document.uploadedAt ? t('documents.replaceDocument') : t('documents.chooseFile')}
              icon="cloud-upload-outline"
              onPress={() => setActionsOpen(true)}
              loading={upload.isPending}
              fullWidth
            />
            {document.applicationId ? (
              <Button label={t('documents.openApplication')} variant="secondary" onPress={() => router.push(`/application/${document.applicationId}`)} fullWidth />
            ) : null}
          </View>
        ) : null}

        {!isStudent && canVerify ? (
          <View style={styles.actions}>
            <Button
              label={t('documents.approve')}
              icon="checkmark-circle-outline"
              onPress={() =>
                review.mutate(
                  { documentId: document.id, status: 'approved' },
                  { onSuccess: () => toast.show(t('documents.approved')) },
                )
              }
              loading={review.isPending}
              fullWidth
            />
            <Button label={t('documents.reject')} variant="danger" onPress={() => setReviewOpen(true)} fullWidth />
            <Button
              label={t('docStatus.missing')}
              variant="secondary"
              onPress={() => review.mutate({ documentId: document.id, status: 'missing' }, { onSuccess: () => toast.show(t('documents.markedMissing')) })}
              fullWidth
            />
          </View>
        ) : null}
      </ScrollScreen>

      <AppSheet visible={actionsOpen} onClose={() => setActionsOpen(false)} title={t('common.upload')} subtitle={t('documents.pickerHint')}>
        {upload.isPending ? (
          <View style={styles.uploading}>
            <ActivityIndicator color={palette.brand} />
            <AppText variant="caption" tone="muted">
              {t('common.uploading')}
            </AppText>
          </View>
        ) : null}
        <Button label={t('documents.chooseFile')} icon="document-outline" variant="secondary" onPress={() => { void pickFile(); }} fullWidth />
        <Button label={t('documents.fromLibrary')} icon="images-outline" variant="secondary" onPress={() => { void pickImage('library'); }} fullWidth />
        <Button label={t('documents.takePhoto')} icon="camera-outline" variant="secondary" onPress={() => { void pickImage('camera'); }} fullWidth />
      </AppSheet>

      <AppSheet visible={reviewOpen} onClose={() => setReviewOpen(false)} title={t('documents.rejectTitle')} subtitle={t('documents.rejectBody')}>
        <Field label={t('documents.reviewNote')} value={reason} onChangeText={setReason} multiline placeholder={t('documents.rejectPlaceholder')} />
        <Button
          label={t('common.send')}
          onPress={() => {
            if (!reason.trim()) return;
            review.mutate(
              { documentId: document.id, status: 'rejected', note: reason.trim() },
              {
                onSuccess: () => {
                  setReviewOpen(false);
                  setReason('');
                  toast.show(t('documents.rejected'));
                },
              },
            );
          }}
          loading={review.isPending}
          fullWidth
        />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setReviewOpen(false)} fullWidth haptic="none" />
      </AppSheet>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.xl },
  statusCard: { gap: spacing.md },
  statusTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  iconWrap: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: palette.brandWash, alignItems: 'center', justifyContent: 'center' },
  statusBody: { flex: 1, gap: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  noteCard: { gap: spacing.sm },
  noteDanger: { backgroundColor: palette.redWash, borderColor: 'rgba(240,87,75,0.32)' },
  noteInfo: { backgroundColor: palette.blueWash, borderColor: 'rgba(91,141,239,0.32)' },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  previewCard: { gap: spacing.md },
  previewBox: {
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSunken,
    alignItems: 'center',
    gap: spacing.md,
  },
  previewText: { maxWidth: 280 },
  ownerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { gap: spacing.md },
  uploading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, justifyContent: 'center', paddingVertical: spacing.md },
});
