import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import * as Haptics from 'expo-haptics';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Timeline, UniversityLogo, useRelativeLabel } from '@/components/domain/cards';
import { UniversityCampusPhoto, universityCampusImages } from '@/components/domain/university-campus';
import { DocumentBadge, useWorkflow } from '@/components/domain/status';
import { Button, IconButton } from '@/components/ui/button';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { ScrollScreen, StickyFooter } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Avatar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useAddNote, useSetApplicationStatus } from '@/data/mutations';
import { useApplication } from '@/data/queries';
import { usePermissions, useSession } from '@/data/store';
import type { ApplicationStatusKey } from '@/domain/types';
import { formatDate, formatMoney } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { layout, palette, radius, spacing } from '@/theme/tokens';

function ApplicationStageRail({ statuses, current, interactive = false }: { statuses: ReturnType<typeof useWorkflow>['activeStatuses']; current: ApplicationStatusKey; interactive?: boolean }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const stages = statuses.filter((entry) => !entry.isTerminal);
  const currentOrder = statuses.find((entry) => entry.key === current)?.order ?? 0;
  const completed = stages.filter((entry) => entry.order <= currentOrder).length;
  const [selected, setSelected] = useState<ApplicationStatusKey>(current);
  const { locale } = useLocale();

  if (interactive) {
    const active = statuses.find((entry) => entry.key === selected);
    return (
      <View style={styles.studentStageGroup}>
        <View style={styles.stageRail}>
          {stages.map((entry) => (
            <Pressable key={entry.key} accessibilityRole="button" accessibilityLabel={locale === 'ar' ? entry.labelAr : entry.label} accessibilityState={{ selected: entry.key === selected }} onPress={() => { setSelected(entry.key); void Haptics.selectionAsync(); }} style={styles.studentStageTouch}>
              <View style={[styles.stageSegment, { flex: 0, backgroundColor: entry.order <= currentOrder ? palette.brand : palette.border, height: entry.key === selected ? 7 : 4 }]} />
            </Pressable>
          ))}
        </View>
        {active ? <AppText variant="caption" tone="muted">{locale === 'ar' ? active.labelAr : active.label}</AppText> : null}
      </View>
    );
  }

  return (
    <View style={styles.stageRail} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: stages.length, now: completed }}>
      {stages.map((entry) => (
        <View key={entry.key} style={[styles.stageSegment, { backgroundColor: entry.order <= currentOrder ? palette.brand : palette.border }]} />
      ))}
    </View>
  );
}

export default function ApplicationDetailScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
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
  const workflow = useWorkflow();
  const { label, activeStatuses, progress } = workflow;
  const [statusOpen, setStatusOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteBody, setNoteBody] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const isStudent = session?.role === 'student';
  const canReview = can('applications.update_status');
  const canNote = can('applications.review');
  const back = () => router.canGoBack() ? router.back() : router.replace('/');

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
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.loadingTop}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ListSkeleton rows={6} /></View>
        </SafeAreaView>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.loadingTop}><IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" /></View>
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
        </SafeAreaView>
      </>
    );
  }

  const { application, program, university, student, advisor, documents, requirements, notes, timeline } = data;
  const universityName = locale === 'ar' ? university.nameAr : university.name;
  const programName = locale === 'ar' ? program.nameAr : program.name;
  const missing = requirements.filter((requirement) => requirement.required && !requirement.done);
  const openConversation = () => {
    if (data.thread) router.push(`/chat/${data.thread.id}`);
    else if (isStudent) router.push('/student/messages');
    else router.push(`/people/${student.id}`);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScrollScreen bottomInset={false} contentStyle={styles.content}>
          <View style={styles.topBar}>
            <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
            {!isStudent && data.thread ? <IconButton icon="chatbubble-ellipses-outline" accessibilityLabel={t('applications.contactAdvisor')} onPress={openConversation} variant="surface" /> : null}
          </View>

          {isStudent && universityCampusImages(university.logo).length ? <UniversityCampusPhoto logo={university.logo} style={styles.studentCampus} accessibilityLabel={universityName} /> : null}

          <View style={styles.identity}>
            <View style={styles.identityTop}>
              <UniversityLogo logo={university.logo} size={56} radiusValue={radius.md} />
              <View style={styles.identityText}>
                <AppText variant="caption" tone="muted" numberOfLines={1}>{universityName}</AppText>
                <AppText variant="title" weight="bold" numberOfLines={2}>{programName}</AppText>
              </View>
            </View>
            <View style={styles.statusLine}>
              <AppText variant="heading" tone={application.status === 'rejected' ? 'danger' : application.status === 'accepted' ? 'success' : 'default'}>{label(application.status)}</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>{application.intake} · {application.code}</AppText>
            </View>
            {!workflow.isTerminal(application.status) ? <ApplicationStageRail statuses={activeStatuses} current={application.status} interactive={isStudent} /> : null}
            <View style={styles.facts}>
              <View style={styles.fact}>
                <AppText variant="caption" tone="muted">{t('applications.lastUpdate')}</AppText>
                <AppText variant="bodyMedium">{relative(application.updatedAt)}</AppText>
              </View>
              <View style={styles.fact}>
                <AppText variant="caption" tone="muted">{t('applications.feeStatus')}</AppText>
                <AppText variant="bodyMedium" tone={application.feePaid ? 'success' : 'danger'}>{application.feePaid ? t('applications.feePaid') : t('applications.feeUnpaid')}</AppText>
              </View>
            </View>
            {!isStudent ? (
              <Pressable accessibilityRole="button" onPress={() => router.push(`/people/${student.id}`)} style={styles.studentLink}>
                <Avatar firstName={student.firstName} lastName={student.lastName} size={34} />
                <View style={styles.studentLinkBody}>
                  <AppText variant="caption" tone="muted">{t('roles.student')}</AppText>
                  <AppText variant="bodyMedium" numberOfLines={1}>{student.firstName} {student.lastName}</AppText>
                </View>
                <Reicon name="chevron-forward" size={16} color={palette.textFaint} />
              </Pressable>
            ) : null}
          </View>

          {application.offer ? (
            <View style={styles.offer}>
              <View style={styles.offerHeader}>
                <AppText variant="caption" tone="success">{t('applications.offerTitle')}</AppText>
                <AppText variant="caption" tone="muted">{t('applications.expires')} {formatDate(application.offer.expiresAt, locale, 'medium')}</AppText>
              </View>
              <AppText variant="display" weight="bold" tone="success">{application.offer.scholarshipPercent}%</AppText>
              <AppText variant="bodyMedium">{t('applications.scholarship')}</AppText>
              <View style={styles.offerFacts}>
                <View style={styles.fact}>
                  <AppText variant="caption" tone="muted">{t('applications.tuition')}</AppText>
                  <AppText variant="bodyMedium">{formatMoney(application.offer.tuitionUsd, locale)}</AppText>
                </View>
                <View style={styles.fact}>
                  <AppText variant="caption" tone="muted">{t('applications.deposit')}</AppText>
                  <AppText variant="bodyMedium">{formatMoney(application.offer.depositUsd, locale)}</AppText>
                </View>
              </View>
              {isStudent ? (
                <View style={styles.offerActions}>
                  <Button label={t('applications.acceptOffer')} size="sm" onPress={() => Alert.alert(t('applications.acceptOffer'), t('applications.acceptConfirm'), [
                    { text: t('common.cancel'), style: 'cancel' },
                    { text: t('common.confirm'), onPress: () => setStatus.mutate({ applicationId: application.id, status: 'accepted' }, { onSuccess: () => toast.show(t('applications.accepted')) }) },
                  ])} />
                  <Button label={t('applications.declineOffer')} size="sm" variant="secondary" onPress={() => Alert.alert(t('applications.declineOffer'), t('common.deleteConfirm'), [
                    { text: t('common.cancel'), style: 'cancel' },
                    { text: t('common.confirm'), style: 'destructive', onPress: () => setStatus.mutate({ applicationId: application.id, status: 'closed' }, { onSuccess: () => toast.show(t('applications.declined')) }) },
                  ])} />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.section}>
            <View style={styles.sectionTitle}>
              <AppText variant="heading">{t('applications.requirements')}</AppText>
              <AppText variant="caption" tone={missing.length ? 'brand' : 'success'}>{missing.length ? `${missing.length} ${t('applications.missing').toLowerCase()}` : t('applications.complete')}</AppText>
            </View>
            {canReview && missing.length ? (
              <Pressable accessibilityRole="button" onPress={() => setStatus.mutate({ applicationId: application.id, status: 'awaiting_documents' }, { onSuccess: () => toast.show(t('applications.requested')) })} style={styles.requestDocs}>
                <AppText variant="label" tone="brand">{t('applications.requestDocuments')}</AppText>
                <Reicon name="chevron-forward" size={15} color={palette.brand} />
              </Pressable>
            ) : null}
            <View style={styles.rowList}>
              {requirements.map((requirement) => (
                <Pressable key={requirement.id} accessibilityRole="button" accessibilityLabel={t(requirement.labelKey)} onPress={() => router.push(requirement.documentId ? `/document/${requirement.documentId}` : isStudent ? '/student/documents' : `/people/${student.id}`)} style={({ pressed }) => [styles.requirementRow, pressed && styles.pressed]}>
                  <Reicon name={requirement.done ? 'checkmark-circle' : requirement.required ? 'alert-circle-outline' : 'ellipse-outline'} size={18} color={requirement.done ? palette.green : requirement.required ? palette.brand : palette.textFaint} />
                  <View style={styles.requirementBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>{t(requirement.labelKey)}</AppText>
                    <AppText variant="caption" tone="muted" numberOfLines={1}>{requirement.done ? t('applications.complete') : requirement.required ? t('applications.missing') : t('common.optional')}</AppText>
                  </View>
                  <Reicon name="chevron-forward" size={15} color={palette.textFaint} />
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionTitle}>
              <AppText variant="heading">{t('applications.documents')}</AppText>
              <Pressable accessibilityRole="button" onPress={() => router.push(isStudent ? '/student/documents' : `/people/${student.id}`)}>
                <AppText variant="label" tone="muted">{t('common.seeAll')}</AppText>
              </Pressable>
            </View>
            {documents.length ? (
              <View style={styles.rowList}>
                {documents.slice(0, 4).map((document) => (
                  <Pressable key={document.id} accessibilityRole="button" onPress={() => router.push(`/document/${document.id}`)} style={({ pressed }) => [styles.documentRow, pressed && styles.pressed]}>
                    <Reicon name="document-text-outline" size={18} color={palette.textMuted} />
                    <View style={styles.documentBody}>
                      <AppText variant="bodyMedium" numberOfLines={1}>{document.title}</AppText>
                      <AppText variant="caption" tone="muted" numberOfLines={1}>{document.fileName ?? t('documents.noDocuments')}</AppText>
                    </View>
                    <DocumentBadge status={document.status} size="sm" />
                  </Pressable>
                ))}
              </View>
            ) : <AppText variant="caption" tone="muted">{t('applications.noDocuments')}</AppText>}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionTitle}><AppText variant="heading">{t('applications.timeline')}</AppText></View>
            {timeline.length ? <Timeline items={timeline} /> : <AppText variant="caption" tone="muted">{t('applications.activityEmpty')}</AppText>}
          </View>

          {canNote ? (
            <View style={styles.section}>
              <View style={styles.sectionTitle}>
                <AppText variant="heading">{t('applications.internalNotes')}</AppText>
                <Pressable accessibilityRole="button" onPress={() => setNoteOpen(true)}><AppText variant="label" tone="brand">{t('applications.addNote')}</AppText></Pressable>
              </View>
              {notes.length ? notes.map((note) => (
                <View key={note.id} style={styles.noteRow}>
                  <AppText variant="body" numberOfLines={3}>{note.body}</AppText>
                  <AppText variant="caption" tone="muted">{relative(note.createdAt)}</AppText>
                </View>
              )) : <AppText variant="caption" tone="muted">{t('applications.activityEmpty')}</AppText>}
            </View>
          ) : null}
        </ScrollScreen>

        <StickyFooter style={styles.sticky}>
          {canReview ? (
            <Button label={t('applications.changeStatus')} onPress={() => setStatusOpen(true)} fullWidth />
          ) : (
            <Button
              label={missing.length ? t('documents.title') : t('applications.contactAdvisor')}
              onPress={() => missing.length ? router.push('/student/documents') : openConversation()}
              fullWidth
            />
          )}
        </StickyFooter>
      </SafeAreaView>

      <AppSheet visible={statusOpen} onClose={() => setStatusOpen(false)} title={t('applications.changeStatus')}>
        {activeStatuses.map((entry) => {
          const isCurrent = entry.key === application.status;
          return (
            <Pressable key={entry.key} accessibilityRole="button" accessibilityState={{ selected: isCurrent }} onPress={() => changeStatus(entry.key)} style={({ pressed }) => [styles.statusOption, isCurrent && styles.statusOptionActive, pressed && styles.pressed]}>
              <View style={[styles.statusDot, { backgroundColor: isCurrent ? palette.brand : palette.textFaint }]} />
              <View style={styles.statusOptionBody}>
                <AppText variant="bodyMedium" color={isCurrent ? palette.brand : palette.text}>{label(entry.key)}</AppText>
                <AppText variant="caption" tone="muted" numberOfLines={2}>{entry.description}</AppText>
              </View>
              {isCurrent ? <Reicon name="checkmark" size={18} color={palette.brand} /> : null}
            </Pressable>
          );
        })}
        <Field label={t('applications.statusNote')} value={statusNote} onChangeText={setStatusNote} multiline placeholder={t('applications.notePlaceholder')} />
      </AppSheet>

      <AppSheet visible={noteOpen} onClose={() => setNoteOpen(false)} title={t('applications.addNote')}>
        <Field label={t('applications.internalNotes')} value={noteBody} onChangeText={setNoteBody} multiline placeholder={t('applications.notePlaceholder')} />
        <Button label={t('common.save')} onPress={() => {
          if (!noteBody.trim()) return;
          addNote.mutate({ studentId: student.id, applicationId: application.id, body: noteBody.trim() }, {
            onSuccess: () => { setNoteBody(''); setNoteOpen(false); toast.show(t('applications.noteSaved')); },
          });
        }} loading={addNote.isPending} fullWidth />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setNoteOpen(false)} fullWidth haptic="none" />
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  loadingTop: { paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  pad: { padding: spacing.xl },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: layout.tabBarClearance, gap: spacing['3xl'] },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  studentCampus: { width: '100%', height: 190, borderRadius: radius.xl, backgroundColor: palette.surfaceRaised },
  identity: { gap: spacing.lg },
  identityTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  identityText: { flex: 1, gap: spacing.xs },
  statusLine: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md },
  stageRail: { flexDirection: 'row', gap: spacing.xs },
  stageSegment: { flex: 1, height: 4, borderRadius: radius.pill },
  studentStageGroup: { gap: spacing.sm },
  studentStageTouch: { flex: 1, minHeight: 44, justifyContent: 'center' },
  facts: { flexDirection: 'row', gap: spacing.xl, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, paddingTop: spacing.md },
  fact: { flex: 1, gap: spacing.xs },
  studentLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  studentLinkBody: { flex: 1, gap: 2 },
  offer: { padding: spacing.xl, backgroundColor: palette.greenWash, borderRadius: radius.xl, gap: spacing.md },
  offerHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  offerFacts: { flexDirection: 'row', gap: spacing['3xl'] },
  offerActions: { flexDirection: 'row', gap: spacing.md },
  section: { gap: spacing.lg },
  sectionTitle: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.md },
  requestDocs: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  rowList: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  requirementRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  requirementBody: { flex: 1, gap: 2 },
  documentRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  documentBody: { flex: 1, gap: 2 },
  noteRow: { gap: spacing.xs, paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  sticky: { paddingTop: spacing.md },
  statusOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.border },
  statusOptionActive: { borderColor: 'rgba(30,215,96,0.4)', backgroundColor: palette.brandWash },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusOptionBody: { flex: 1, gap: 1 },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
