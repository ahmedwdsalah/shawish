import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApplicationCard, DocumentRow, TaskRow } from '@/components/domain/cards';
import { TaskFormSheet } from '@/components/domain/task-form';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Avatar, Card, Chip, Divider, ProgressBar, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useAddNote, useAssignStudent, useToggleTask } from '@/data/mutations';
import { useStaffDirectory, useStudentDetail } from '@/data/queries';
import { usePermissions } from '@/data/store';
import { formatDate } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

type Tab = 'overview' | 'applications' | 'documents' | 'notes' | 'tasks';

export default function StudentProfileScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const can = usePermissions();
  const { data, isLoading, isError, refetch } = useStudentDetail(id);
  const staffDirectory = useStaffDirectory();
  const assign = useAssignStudent();
  const addNote = useAddNote();
  const toggleTask = useToggleTask();

  const [tab, setTab] = useState<Tab>('overview');
  const [assignOpen, setAssignOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [note, setNote] = useState('');

  const canAssign = can('students.assign');
  const canNote = can('applications.review');

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: t('staff.studentProfile') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('staff.studentProfile') }} />
        <View style={styles.pad}>
          <ErrorState onRetry={() => { void refetch(); }} />
        </View>
      </>
    );
  }

  const { student, advisor, applications, documents, tasks, notes, threads } = data;
  const fullName = `${student.firstName} ${student.lastName}`;
  const thread = threads[0];

  const openExternal = (url: string) => {
    void Linking.openURL(url).catch(() => toast.show(t('app.forbidden')));
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'overview', label: t('staff.overview') },
    { key: 'applications', label: t('staff.applicationsTab'), count: applications.length },
    { key: 'documents', label: t('staff.documentsTab'), count: documents.length },
    { key: 'notes', label: t('staff.notesTab'), count: notes.length },
    { key: 'tasks', label: t('staff.tasksTab'), count: tasks.filter((task) => task.status === 'open').length },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: fullName,
          headerRight: () => (
            <View style={styles.headerActions}>
              {thread ? (
                <IconButton icon="chatbubble-ellipses-outline" accessibilityLabel={t('staff.messagesTab')} onPress={() => router.push(`/chat/${thread.thread.id}`)} />
              ) : null}
              <IconButton icon="add" accessibilityLabel={t('tasks.newTask')} onPress={() => setTaskOpen(true)} />
            </View>
          ),
        }}
      />
      <ScrollScreen>
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <Avatar firstName={student.firstName} lastName={student.lastName} size={52} />
            <View style={styles.heroBody}>
              <AppText variant="heading" numberOfLines={2}>
                {fullName}
              </AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>
                {student.city} · {student.nationality}
              </AppText>
              <View style={styles.heroTags}>
                <StatusPill label={t(`stage.${student.stage}`)} tone="info" size="sm" />
                <StatusPill label={t(`source.${student.source}`)} tone="neutral" size="sm" />
              </View>
            </View>
          </View>
          <View style={styles.contactRow}>
            <Pressable accessibilityRole="button" onPress={() => openExternal(`tel:${student.phone.replace(/\s/g, '')}`)} style={styles.contactButton}>
              <Reicon name="call-outline" size={16} color={palette.text} />
              <AppText variant="caption">{t('staff.callStudent')}</AppText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => openExternal(`mailto:${student.email}`)} style={styles.contactButton}>
              <Reicon name="mail-outline" size={16} color={palette.text} />
              <AppText variant="caption">{t('staff.emailStudent')}</AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => openExternal(`https://wa.me/${(student.whatsapp ?? student.phone).replace(/[^0-9]/g, '')}`)}
              style={styles.contactButton}
            >
              <Reicon name="logo-whatsapp" size={16} color={palette.text} />
              <AppText variant="caption">{t('staff.whatsappStudent')}</AppText>
            </Pressable>
          </View>
        </Card>

        <View style={styles.chips}>
          {tabs.map((entry) => (
            <Chip key={entry.key} label={entry.label} selected={tab === entry.key} onPress={() => setTab(entry.key)} count={entry.count} />
          ))}
        </View>

        {tab === 'overview' ? (
          <>
            <View>
              <SectionHeader title={t('settings.academic')} />
              <Card style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.highSchool')}
                  </AppText>
                  <AppText variant="caption" align="end" numberOfLines={2} style={styles.infoValue}>
                    {student.academic.highSchool || t('common.unknown')}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.graduationYear')}
                  </AppText>
                  <AppText variant="caption">{student.academic.graduationYear}</AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.gpa')}
                  </AppText>
                  <AppText variant="caption">
                    {student.academic.gpa || '—'} / {student.academic.gpaScale}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.diplomaType')}
                  </AppText>
                  <AppText variant="caption" align="end" numberOfLines={2} style={styles.infoValue}>
                    {student.academic.diplomaType || t('common.unknown')}
                  </AppText>
                </View>
                {student.academic.languageTests.map((test) => (
                  <View key={`${test.name}-${test.year}`}>
                    <Divider />
                    <View style={styles.infoRow}>
                      <AppText variant="caption" tone="muted">
                        {test.name}
                      </AppText>
                      <AppText variant="caption">
                        {test.score} · {test.year}
                      </AppText>
                    </View>
                  </View>
                ))}
              </Card>
            </View>

            <View>
              <SectionHeader title={t('staff.studyPlan')} />
              <Card style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.degreeLevel')}
                  </AppText>
                  <AppText variant="caption">{t(`degree.${student.degreeLevel}`)}</AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.destination')}
                  </AppText>
                  <AppText variant="caption" align="end" numberOfLines={2} style={styles.infoValue}>
                    {student.destinations.map((destination) => t(`universities.destinations.${destination}`)).join(' · ')}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.studyLanguage')}
                  </AppText>
                  <AppText variant="caption">{t(`studyLanguage.${student.studyLanguage}`)}</AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('staff.budget')}
                  </AppText>
                  <AppText variant="caption">{student.budgetUsd ? `$${student.budgetUsd.toLocaleString('en-US')}` : '—'}</AppText>
                </View>
                <Divider />
                <View style={styles.infoRow}>
                  <AppText variant="caption" tone="muted">
                    {t('onboarding.fields')}
                  </AppText>
                  <AppText variant="caption" align="end" numberOfLines={3} style={styles.infoValue}>
                    {student.fields.join(', ') || '—'}
                  </AppText>
                </View>
              </Card>
            </View>

            <View>
              <SectionHeader title={t('home.completeness')} actionLabel={canAssign ? t('staff.assignAdvisor') : undefined} onAction={canAssign ? () => setAssignOpen(true) : undefined} />
              <Card style={styles.advisorCard}>
                <View style={styles.advisorRow}>
                  <Avatar firstName={advisor?.firstName} lastName={advisor?.lastName} size={40} />
                  <View style={styles.advisorBody}>
                    <AppText variant="micro" tone="faint">
                      {t('home.advisor').toUpperCase()}
                    </AppText>
                    <AppText variant="bodyMedium">{advisor ? `${advisor.firstName} ${advisor.lastName}` : t('staff.unassigned')}</AppText>
                    {advisor ? (
                      <AppText variant="caption" tone="faint">
                        {advisor.title}
                      </AppText>
                    ) : null}
                  </View>
                  {advisor ? <StatusPill label={t('staff.assigned')} tone="success" size="sm" /> : null}
                </View>
                <View style={styles.progressBlock}>
                  <View style={styles.progressHeader}>
                    <AppText variant="caption" tone="muted">
                      {t('home.completeness')}
                    </AppText>
                    <AppText variant="caption" tone="brand">
                      {student.completion}%
                    </AppText>
                  </View>
                  <ProgressBar value={student.completion} height={5} />
                </View>
                <AppText variant="caption" tone="faint">
                  {t('staff.source')}: {t(`source.${student.source}`)} · {formatDate(student.createdAt, locale, 'medium')}
                </AppText>
              </Card>
            </View>
          </>
        ) : null}

        {tab === 'applications' ? (
          applications.length ? (
            <View style={styles.stack}>
              {applications.map((item) => (
                <ApplicationCard key={item.application.id} item={item} />
              ))}
            </View>
          ) : (
            <EmptyState icon="document-text-outline" title={t('applications.emptyTitle')} body={t('applications.emptyBody')} />
          )
        ) : null}

        {tab === 'documents' ? (
          documents.length ? (
            <Card padded={false}>
              {documents.map((document, index) => (
                <View key={document.id}>
                  {index > 0 ? <Divider inset={spacing.xl} /> : null}
                  <DocumentRow document={document} onPress={() => router.push(`/document/${document.id}`)} />
                </View>
              ))}
            </Card>
          ) : (
            <EmptyState icon="folder-open-outline" title={t('documents.noDocuments')} body={t('documents.noDocumentsHint')} />
          )
        ) : null}

        {tab === 'notes' ? (
          <>
            <SectionHeader title={t('applications.internalNotes')} actionLabel={canNote ? t('applications.addNote') : undefined} onAction={canNote ? () => setNoteOpen(true) : undefined} />
            {notes.length ? (
              <Card style={styles.notesCard}>
                {notes.map((entry) => (
                  <View key={entry.id} style={styles.noteRow}>
                    <AppText variant="body" numberOfLines={4}>
                      {entry.body}
                    </AppText>
                    <AppText variant="caption" tone="faint">
                      {formatDate(entry.createdAt, locale, 'medium')}
                    </AppText>
                  </View>
                ))}
              </Card>
            ) : (
              <EmptyState icon="create-outline" title={t('staff.noNotes')} compact />
            )}
          </>
        ) : null}

        {tab === 'tasks' ? (
          tasks.length ? (
            <Card padded={false}>
              {tasks.map((task, index) => (
                <View key={task.id}>
                  {index > 0 ? <Divider inset={spacing.xl} /> : null}
                  <TaskRow task={task} onToggle={() => toggleTask.mutate(task.id)} />
                </View>
              ))}
            </Card>
          ) : (
            <EmptyState icon="checkbox-outline" title={t('tasks.emptyOpen')} body={t('tasks.emptyOpenHint')} actionLabel={t('tasks.newTask')} onAction={() => setTaskOpen(true)} />
          )
        ) : null}

        <View style={styles.footerActions}>
          {thread ? (
            <Button label={t('messages.title')} variant="secondary" icon="chatbubble-outline" onPress={() => router.push(`/chat/${thread.thread.id}`)} style={styles.footerButton} />
          ) : null}
          <Button label={t('tasks.newTask')} variant="secondary" icon="add" onPress={() => setTaskOpen(true)} style={styles.footerButton} />
        </View>
      </ScrollScreen>

      <AppSheet visible={assignOpen} onClose={() => setAssignOpen(false)} title={t('staff.assignAdvisor')}>
        {(staffDirectory.data ?? []).map((member) => (
          <Pressable
            key={member.id}
            accessibilityRole="button"
            onPress={() => {
              assign.mutate(
                { studentId: student.id, staffId: member.id },
                {
                  onSuccess: () => {
                    setAssignOpen(false);
                    toast.show(t('staff.assignSuccess'));
                  },
                },
              );
            }}
            style={({ pressed }) => [styles.staffOption, pressed && { opacity: 0.7 }]}
          >
            <Avatar firstName={member.firstName} lastName={member.lastName} size={36} />
            <View style={styles.advisorBody}>
              <AppText variant="bodyMedium">{`${member.firstName} ${member.lastName}`}</AppText>
              <AppText variant="caption" tone="faint">
                {member.title} · {t('staff.activeCases', { count: member.activeCases })}
              </AppText>
            </View>
            {student.assignedStaffId === member.id ? <Reicon name="checkmark" size={18} color={palette.brand} /> : null}
          </Pressable>
        ))}
        <Button
          label={t('staff.unassigned')}
          variant="ghost"
          onPress={() => assign.mutate({ studentId: student.id, staffId: undefined }, { onSuccess: () => { setAssignOpen(false); toast.show(t('staff.assignSuccess')); } })}
          fullWidth
        />
      </AppSheet>

      <AppSheet visible={noteOpen} onClose={() => setNoteOpen(false)} title={t('applications.addNote')}>
        <Field label={t('applications.internalNotes')} value={note} onChangeText={setNote} multiline placeholder={t('staff.notePlaceholder')} />
        <Button
          label={t('common.save')}
          onPress={() => {
            if (!note.trim()) return;
            addNote.mutate(
              { studentId: student.id, body: note.trim() },
              {
                onSuccess: () => {
                  setNote('');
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

      <TaskFormSheet visible={taskOpen} onClose={() => setTaskOpen(false)} studentId={student.id} />
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  headerActions: { flexDirection: 'row', gap: spacing.xs },
  hero: { gap: spacing.lg },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  heroBody: { flex: 1, gap: spacing.sm },
  heroTags: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  contactRow: { flexDirection: 'row', gap: spacing.md },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: palette.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  infoCard: { gap: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  infoValue: { flex: 1 },
  advisorCard: { gap: spacing.lg },
  advisorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  advisorBody: { flex: 1, gap: 1 },
  progressBlock: { gap: spacing.sm },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stack: { gap: spacing.lg },
  notesCard: { gap: spacing.lg },
  noteRow: { gap: 2, paddingBottom: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  footerActions: { flexDirection: 'row', gap: spacing.md },
  footerButton: { flex: 1 },
  staffOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
