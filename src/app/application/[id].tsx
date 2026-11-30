import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Timeline, UniversityLogo, useRelativeLabel } from '@/components/domain/cards';
import { StatusBadge, useWorkflow } from '@/components/domain/status';
import { Button, IconButton } from '@/components/ui/button';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Avatar, Card, ProgressBar, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useAddNote, useSetApplicationStatus } from '@/data/mutations';
import { useApplication } from '@/data/queries';
import { usePermissions, useSession } from '@/data/store';
import type { ApplicationStatusKey } from '@/domain/types';
import { formatDate, formatMoney } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function ApplicationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const can = usePermissions();
  const relative = useRelativeLabel();
  const { data, isLoading, isError, refetch } = useApplication(id);
  const setStatus = useSetApplicationStatus();
  const addNote = useAddNote();
  const { label, activeStatuses, progress } = useWorkflow();

  const [statusOpen, setStatusOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteBody, setNoteBody] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const isStudent = session?.role === 'student';
  const canReview = can('applications.update_status');
  const canNote = can('applications.review');

  const changeStatus = (next: ApplicationStatusKey) => {
    if (!data) return;
    const labelText = label(next);
    Alert.alert(t('applications.changeStatus'), `${data.program.name} → ${labelText}`, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        onPress: () => {
          setStatus.mutate(
            { applicationId: data.application.id, status: next, note: statusNote || undefined },
            {
              onSuccess: () => {
                setStatusOpen(false);
                setStatusNote('');
                toast.show(t('applications.statusUpdated'));
              },
            },
          );
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('applications.title') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('applications.title') }} />
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      </>
    );
  }

  const { application, program, university, student, advisor, documents, requirements, notes, timeline } = data;
  const universityName = locale === 'ar' ? university.nameAr : university.name;
  const programName = locale === 'ar' ? program.nameAr : program.name;
  const missing = requirements.filter((requirement) => requirement.required && !requirement.done);

  return (
    <>
      <Stack.Screen
        options={{
          title: t('applications.title'),
          headerRight: () => (
            <View style={styles.headerActions}>
              {data.thread ? (
                <IconButton
                  icon="chatbubble-ellipses-outline"
                  accessibilityLabel={t('applications.contactAdvisor')}
                  onPress={() => router.push(`/chat/${data.thread?.id}`)}
                />
              ) : null}
              {canReview ? (
                <IconButton icon="swap-horizontal" accessibilityLabel={t('applications.changeStatus')} onPress={() => setStatusOpen(true)} />
              ) : null}
            </View>
          ),
        }}
      />
      <ScrollScreen>
        <Card style={styles.identity}>
          <View style={styles.identityTop}>
            <UniversityLogo logo={university.logo} size={48} radiusValue={radius.md} />
            <View style={styles.identityBody}>
              <AppText variant="heading" numberOfLines={2}>
                {programName}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {universityName} · {t(`degree.${program.degree}`)} · {t('universities.years', { count: program.durationYears }).replace(/ /g, '\u00a0')}
              </AppText>
            </View>
          </View>
          <View style={styles.statusRow}>
            <StatusBadge status={application.status} />
            <AppText variant="caption" tone="faint">
              {application.code}
            </AppText>
          </View>
          <ProgressBar value={progress(application.status)} height={6} />
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('applications.intake').toUpperCase()}
              </AppText>
              <AppText variant="caption">{application.intake}</AppText>
            </View>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('applications.lastUpdate').toUpperCase()}
              </AppText>
              <AppText variant="caption">{formatDate(application.updatedAt, locale, 'medium')}</AppText>
            </View>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('applications.assignedTo').toUpperCase()}
              </AppText>
              <AppText variant="caption" numberOfLines={1}>
                {advisor ? `${advisor.firstName} ${advisor.lastName}` : t('common.unknown')}
              </AppText>
            </View>
            <View style={styles.metaItem}>
              <AppText variant="micro" tone="faint">
                {t('applications.feeStatus').toUpperCase()}
              </AppText>
              <AppText variant="caption" tone={application.feePaid ? 'success' : 'danger'}>
                {application.feePaid ? t('applications.feePaid') : t('applications.feeUnpaid')}
              </AppText>
            </View>
          </View>
          {!isStudent ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/people/${student.id}`)}
              style={({ pressed }) => [styles.studentLink, pressed && { opacity: 0.7 }]}
            >
              <Avatar firstName={student.firstName} lastName={student.lastName} size={30} />
              <View style={styles.studentLinkBody}>
                <AppText variant="caption" tone="muted">
                  {t('roles.student')}
                </AppText>
                <AppText variant="bodyMedium" numberOfLines={1}>
                  {student.firstName} {student.lastName}
                </AppText>
              </View>
              <Ionicons name="chevron-forward" size={16} color={palette.textFaint} />
            </Pressable>
          ) : null}
        </Card>

        {application.offer ? (
          <Card style={styles.offerCard}>
            <View style={styles.offerTop}>
              <AppText variant="micro" tone="success">
                {t('applications.offerTitle').toUpperCase()}
              </AppText>
              <AppText variant="caption" tone="faint">
                {t('applications.expires')} {formatDate(application.offer.expiresAt, locale, 'medium')}
              </AppText>
            </View>
            <View style={styles.offerGrid}>
              <View style={styles.offerItem}>
                <AppText variant="caption" tone="faint">
                  {t('applications.tuition')}
                </AppText>
                <AppText variant="subheading">{formatMoney(application.offer.tuitionUsd, locale)}</AppText>
              </View>
              <View style={styles.offerItem}>
                <AppText variant="caption" tone="faint">
                  {t('applications.scholarship')}
                </AppText>
                <AppText variant="subheading" color={palette.green}>
                  {application.offer.scholarshipPercent}%
                </AppText>
              </View>
              <View style={styles.offerItem}>
                <AppText variant="caption" tone="faint">
                  {t('applications.deposit')}
                </AppText>
                <AppText variant="subheading">{formatMoney(application.offer.depositUsd, locale)}</AppText>
              </View>
            </View>
            {isStudent ? (
              <View style={styles.offerActions}>
                <Button
                  label={t('applications.acceptOffer')}
                  size="sm"
                  onPress={() =>
                    Alert.alert(t('applications.acceptOffer'), t('applications.acceptConfirm'), [
                      { text: t('common.cancel'), style: 'cancel' },
                      {
                        text: t('common.confirm'),
                        onPress: () =>
                          setStatus.mutate(
                            { applicationId: application.id, status: 'accepted' },
                            { onSuccess: () => toast.show(t('applications.accepted')) },
                          ),
                      },
                    ])
                  }
                />
                <Button
                  label={t('applications.declineOffer')}
                  size="sm"
                  variant="secondary"
                  onPress={() =>
                    Alert.alert(t('applications.declineOffer'), t('common.deleteConfirm'), [
                      { text: t('common.cancel'), style: 'cancel' },
                      {
                        text: t('common.confirm'),
                        style: 'destructive',
                        onPress: () =>
                          setStatus.mutate(
                            { applicationId: application.id, status: 'closed' },
                            { onSuccess: () => toast.show(t('applications.declined')) },
                          ),
                      },
                    ])
                  }
                />
              </View>
            ) : null}
          </Card>
        ) : null}

        <View>
          <SectionHeader
            title={t('applications.requirements')}
            meta={missing.length ? `${missing.length} ${t('applications.missing').toLowerCase()}` : t('applications.complete')}
            actionLabel={canReview && missing.length ? t('applications.requestDocuments') : undefined}
            onAction={
              canReview && missing.length
                ? () => setStatus.mutate({ applicationId: application.id, status: 'awaiting_documents' }, { onSuccess: () => toast.show(t('applications.requested')) })
                : undefined
            }
          />
          <Card padded={false}>
            {requirements.map((requirement, index) => (
              <View key={requirement.id}>
                {index > 0 ? <View style={styles.divider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(requirement.labelKey)}
                  onPress={() => (requirement.documentId ? router.push(`/document/${requirement.documentId}`) : router.push('/student/documents'))}
                  style={({ pressed }) => [styles.requirementRow, pressed && { opacity: 0.7 }]}
                >
                  <Ionicons
                    name={requirement.done ? 'checkmark-circle' : requirement.required ? 'alert-circle-outline' : 'ellipse-outline'}
                    size={18}
                    color={requirement.done ? palette.green : requirement.required ? palette.brand : palette.textFaint}
                  />
                  <View style={styles.requirementBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {t(requirement.labelKey)}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={1}>
                      {requirement.done ? t('applications.complete') : requirement.required ? t('applications.missing') : t('common.optional')}
                    </AppText>
                  </View>
                  <Ionicons name="chevron-forward" size={15} color={palette.textFaint} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        <View>
          <SectionHeader title={t('applications.documents')} actionLabel={t('common.seeAll')} onAction={() => router.push(isStudent ? '/student/documents' : `/people/${student.id}`)} />
          <Card padded={false}>
            {documents.length ? (
              documents.slice(0, 4).map((document, index) => (
                <View key={document.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push(`/document/${document.id}`)}
                    style={({ pressed }) => [styles.documentRow, pressed && { opacity: 0.7 }]}
                  >
                    <Ionicons name="document-text-outline" size={17} color={palette.textMuted} />
                    <View style={styles.requirementBody}>
                      <AppText variant="bodyMedium" numberOfLines={1}>
                        {document.title}
                      </AppText>
                      <AppText variant="caption" tone="faint" numberOfLines={1}>
                        {document.fileName}
                      </AppText>
                    </View>
                    <StatusPill
                      label={t(`docStatus.${document.status}`)}
                      tone={document.status === 'approved' ? 'success' : document.status === 'rejected' ? 'danger' : document.status === 'missing' ? 'neutral' : 'info'}
                      size="sm"
                    />
                  </Pressable>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <AppText variant="caption" tone="muted">
                  {t('applications.noDocuments')}
                </AppText>
              </View>
            )}
          </Card>
        </View>

        <View>
          <SectionHeader title={t('applications.timeline')} />
          <Card>
            {timeline.length ? <Timeline items={timeline} /> : <AppText variant="caption" tone="muted">{t('applications.activityEmpty')}</AppText>}
          </Card>
        </View>

        {canNote ? (
          <View>
            <SectionHeader title={t('applications.internalNotes')} actionLabel={t('applications.addNote')} onAction={() => setNoteOpen(true)} />
            <Card style={styles.notesCard}>
              {notes.length ? (
                notes.map((note) => (
                  <View key={note.id} style={styles.noteRow}>
                    <AppText variant="caption" numberOfLines={3}>
                      {note.body}
                    </AppText>
                    <AppText variant="caption" tone="faint">
                      {relative(note.createdAt)}
                    </AppText>
                  </View>
                ))
              ) : (
                <AppText variant="caption" tone="muted">
                  {t('applications.activityEmpty')}
                </AppText>
              )}
            </Card>
          </View>
        ) : null}

        <View style={styles.bottomActions}>
          {data.thread ? (
            <Button label={t('applications.contactAdvisor')} variant="secondary" icon="chatbubble-outline" onPress={() => router.push(`/chat/${data.thread?.id}`)} style={styles.actionButton} />
          ) : null}
          {isStudent ? (
            <Button label={t('documents.title')} icon="cloud-upload-outline" onPress={() => router.push('/student/documents')} style={styles.actionButton} />
          ) : null}
          {canReview ? (
            <Button label={t('applications.changeStatus')} icon="swap-horizontal" onPress={() => setStatusOpen(true)} style={styles.actionButton} />
          ) : null}
        </View>
      </ScrollScreen>

      <AppSheet visible={statusOpen} onClose={() => setStatusOpen(false)} title={t('applications.changeStatus')} subtitle={`${programName} · ${universityName}`}>
        {activeStatuses.map((entry) => {
          const isCurrent = entry.key === application.status;
          return (
            <Pressable
              key={entry.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isCurrent }}
              onPress={() => changeStatus(entry.key)}
              style={({ pressed }) => [styles.statusOption, isCurrent && styles.statusOptionActive, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.statusDot, { backgroundColor: palette.textFaint }]} />
              <View style={styles.statusOptionBody}>
                <AppText variant="bodyMedium" color={isCurrent ? palette.brand : palette.text}>
                  {label(entry.key)}
                </AppText>
                <AppText variant="caption" tone="faint" numberOfLines={2}>
                  {entry.description}
                </AppText>
              </View>
              {isCurrent ? <Ionicons name="checkmark" size={18} color={palette.brand} /> : null}
            </Pressable>
          );
        })}
        <Field label={t('applications.statusNote')} value={statusNote} onChangeText={setStatusNote} multiline placeholder={t('applications.notePlaceholder')} />
      </AppSheet>

      <AppSheet visible={noteOpen} onClose={() => setNoteOpen(false)} title={t('applications.addNote')}>
        <Field label={t('applications.internalNotes')} value={noteBody} onChangeText={setNoteBody} multiline placeholder={t('applications.notePlaceholder')} />
        <Button
          label={t('common.save')}
          onPress={() => {
            if (!noteBody.trim()) return;
            addNote.mutate(
              { studentId: student.id, applicationId: application.id, body: noteBody.trim() },
              {
                onSuccess: () => {
                  setNoteBody('');
                  setNoteOpen(false);
                  toast.show(t('applications.noteSaved'));
                },
              },
            );
          }}
          loading={addNote.isPending}
          fullWidth
        />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setNoteOpen(false)} fullWidth haptic="none" />
      </AppSheet>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.xl },
  headerActions: { flexDirection: 'row', gap: spacing.xs },
  identity: { gap: spacing.lg },
  identityTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  identityBody: { flex: 1, gap: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  metaItem: { width: '47%', gap: 1 },
  studentLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingTop: spacing.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  studentLinkBody: { flex: 1, gap: 1 },
  offerCard: { gap: spacing.lg, borderColor: 'rgba(55,185,138,0.35)', backgroundColor: palette.greenWash },
  offerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  offerGrid: { flexDirection: 'row', gap: spacing.lg },
  offerItem: { flex: 1, gap: 1 },
  offerActions: { flexDirection: 'row', gap: spacing.md },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  requirementRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  requirementBody: { flex: 1, gap: 1 },
  documentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  emptyRow: { padding: spacing.xl },
  notesCard: { gap: spacing.lg },
  noteRow: { gap: 2, paddingBottom: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  bottomActions: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  actionButton: { flex: 1, minWidth: 140 },
  statusOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
  statusOptionActive: { borderColor: 'rgba(30,215,96,0.4)', backgroundColor: palette.brandWash },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusOptionBody: { flex: 1, gap: 1 },
});
