import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/text';
import { Avatar, Card, ProgressBar, StatusPill } from '@/components/ui/surfaces';
import { DocumentBadge, StatusBadge, useWorkflow } from '@/components/domain/status';
import type { ApplicationSummary, StudentSummary, ThreadSummary, TimelineItem } from '@/data/repository';
import type { DocumentRecord, Task, University } from '@/domain/types';
import { useLocale } from '@/i18n/use-locale';
import { dueState, formatBytes, formatDate, formatNumber, formatTime, relativeBucket } from '@/lib/format';
import { palette, radius, spacing } from '@/theme/tokens';

const universityLogos: Record<string, ImageSourcePropType> = {
  gelisim: require('../../../assets/universities/gelisim.jpg'),
  altinbas: require('../../../assets/universities/altinbas.jpg'),
  uskudar: require('../../../assets/universities/uskudar.jpg'),
  okan: require('../../../assets/universities/okan.png'),
  istinye: require('../../../assets/universities/istinye.png'),
  medipol: require('../../../assets/universities/medipol.png'),
  isik: require('../../../assets/universities/isik.png'),
  bilgi: require('../../../assets/universities/bilgi.png'),
  ozyegin: require('../../../assets/universities/ozyegin.jpg'),
};

export function UniversityLogo({ logo, size = 44, radiusValue = radius.md }: { logo: string; size?: number; radiusValue?: number }) {
  const source = universityLogos[logo] ?? universityLogos.gelisim;
  return (
    <View style={[styles.logoPlate, { width: size, height: size, borderRadius: radiusValue }]}>
      <Image source={source} style={{ width: size - 12, height: size - 12 }} resizeMode="contain" accessible={false} />
    </View>
  );
}

export function useRelativeLabel() {
  const { t } = useTranslation();
  return (iso: string) => {
    const bucket = relativeBucket(iso);
    if (bucket.unit === 'now') return t('time.now');
    return t(`time.${bucket.unit}`, { count: bucket.count });
  };
}

export function ApplicationCard({ item, showStudent = false, onPress }: { item: ApplicationSummary; showStudent?: boolean; onPress?: () => void }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation();
  const { label, progress } = useWorkflow();
  const relative = useRelativeLabel();
  const handlePress = onPress ?? (() => router.push(`/application/${item.application.id}`));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.program.name}, ${item.university.name}, ${label(item.application.status)}`}
      onPress={handlePress}
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      <Card style={styles.appCard}>
        <View style={styles.appTop}>
          <UniversityLogo logo={item.university.logo} size={40} />
          <View style={styles.appTitle}>
            <AppText variant="bodyMedium">
              {locale === 'ar' ? item.program.nameAr : item.program.name}
            </AppText>
            <AppText variant="caption" tone="muted">
              {locale === 'ar' ? item.university.nameAr : item.university.name}
            </AppText>
          </View>
        </View>

        <View style={styles.appMeta}>
          <AppText variant="caption" tone="faint">
            {item.application.intake}
          </AppText>
          <View style={styles.metaDot} />
          <AppText variant="caption" tone="faint">
            {relative(item.application.updatedAt)}
          </AppText>
          {item.application.missingRequirementIds.length ? (
            <>
              <View style={styles.metaDot} />
              <AppText variant="caption" tone="brand">
                {t('applications.missing')} {item.application.missingRequirementIds.length}
              </AppText>
            </>
          ) : null}
          <View style={styles.appStatus}>
            <StatusBadge status={item.application.status} size="sm" />
          </View>
        </View>

        <ProgressBar value={progress(item.application.status)} height={4} />

        <View style={styles.appFooter}>
          {showStudent ? (
            <>
              <Avatar firstName={item.student.firstName} lastName={item.student.lastName} size={22} />
              <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.appFooterText}>
                {item.student.firstName} {item.student.lastName}
              </AppText>
            </>
          ) : (
            <AppText variant="caption" tone="faint" numberOfLines={1} style={styles.appFooterText}>
              {t('applications.code')} {item.application.code}
            </AppText>
          )}
          {item.advisor ? (
            <View style={styles.advisorChip}>
              <Avatar firstName={item.advisor.firstName} lastName={item.advisor.lastName} size={18} />
              <AppText variant="caption" tone="faint" numberOfLines={1}>
                {item.advisor.firstName}
              </AppText>
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

export function UniversityCard({
  university,
  saved,
  onPress,
  onToggleSave,
}: {
  university: University;
  saved?: boolean;
  onPress: () => void;
  onToggleSave?: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation();
  const name = locale === 'ar' ? university.nameAr : university.name;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={({ pressed }) => (pressed ? styles.pressed : undefined)}>
      <Card style={styles.uniCard}>
        <View style={styles.uniTop}>
          <UniversityLogo logo={university.logo} size={52} radiusValue={radius.lg} />
          <View style={styles.uniBody}>
            <AppText variant="bodyMedium" numberOfLines={2}>
              {name}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {university.city} · {university.country}
            </AppText>
          </View>
          {onToggleSave ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={saved ? t('universities.unsave') : t('universities.save')}
              accessibilityState={{ selected: Boolean(saved) }}
              onPress={onToggleSave}
              hitSlop={10}
              style={styles.saveButton}
            >
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color={saved ? palette.brand : palette.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <AppText variant="label" tone="brand">
          {t('universities.tuitionFrom', { amount: formatNumber(university.tuitionFromUsd) })}
        </AppText>
        <View style={styles.uniTags}>
          <AppText variant="caption" tone="faint">
            {t('universities.programCount', { count: university.programCount })}
          </AppText>
          <View style={styles.metaDot} />
          <AppText variant="caption" tone="faint" numberOfLines={1}>
            {university.studyLanguages.map((code) => t(`studyLanguage.${code}`)).join(' · ')}
          </AppText>
        </View>
      </Card>
    </Pressable>
  );
}

export function DocumentRow({ document, onPress }: { document: DocumentRecord; onPress: () => void }) {
  const { locale, isRTL } = useLocale();
  const { t } = useTranslation();
  const tone =
    document.status === 'approved'
      ? palette.green
      : document.status === 'rejected'
        ? palette.red
        : document.status === 'missing'
          ? palette.textFaint
          : palette.blue;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${document.title}, ${t(`docStatus.${document.status}`)}`}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.05)' }}
      style={({ pressed }) => [styles.docRow, pressed && styles.pressed]}
    >
      <View style={styles.docMain}>
      <View style={[styles.docIcon, { backgroundColor: `${tone}1F` }]}>
        <Ionicons
          name={document.kind === 'photo' ? 'image-outline' : document.kind === 'passport' ? 'id-card-outline' : 'document-text-outline'}
          size={18}
          color={tone}
        />
      </View>
      <View style={styles.docBody}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {t(`docKind.${document.kind}`)}
        </AppText>
        {document.uploadedAt ? (
          <AppText variant="caption" tone="faint">
            {document.fileName} · {formatBytes(document.sizeBytes, locale).replace(' ', '\u00a0')}
          </AppText>
        ) : null}
      </View>
      <View style={styles.docTrailing}>
        <DocumentBadge status={document.status} size="sm" />
        <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={15} color={palette.textFaint} />
      </View>
      </View>
      {document.status === 'rejected' && document.reviewNote ? (
        <AppText variant="caption" tone="danger" style={styles.docNote}>
          {document.reviewNote}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export function StudentRow({ item, onPress }: { item: StudentSummary; onPress: () => void }) {
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const pending = item.pendingDocuments;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.student.firstName} ${item.student.lastName}`}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.05)' }}
      style={({ pressed }) => [styles.studentRow, pressed && styles.pressed]}
    >
      <Avatar firstName={item.student.firstName} lastName={item.student.lastName} size={40} />
      <View style={styles.studentBody}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {item.student.firstName} {item.student.lastName}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>
          {item.student.city} · {item.student.nationality}
        </AppText>
        <View style={styles.studentMeta}>
          <AppText variant="caption" tone="faint">
            {t(`stage.${item.student.stage}`)}
          </AppText>
          <View style={styles.metaDot} />
          <AppText variant="caption" tone="faint">
            {relative(item.student.lastActivityAt)}
          </AppText>
        </View>
      </View>
      <View style={styles.studentTrailing}>
        {pending > 0 ? <StatusPill label={t('staff.documentsNeedAction', { count: pending })} tone="brand" size="sm" /> : null}
        <AppText variant="caption" tone="faint">
          {t('staff.applicationsCount', { count: item.applications.length })}
        </AppText>
      </View>
    </Pressable>
  );
}

export function TaskRow({
  task,
  onToggle,
  onPress,
  showStudent,
}: {
  task: Task;
  onToggle: () => void;
  onPress?: () => void;
  showStudent?: string;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation();
  const due = dueState(task.dueAt);
  const done = task.status === 'done';
  const dueLabel =
    due === 'overdue'
      ? t('tasks.overdue')
      : due === 'today'
        ? t('tasks.dueToday')
        : t('tasks.due', { date: formatDate(task.dueAt, locale, 'short') });

  return (
    <View style={styles.taskRow}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={task.title}
        onPress={onToggle}
        hitSlop={8}
        style={[styles.checkbox, done && styles.checkboxDone]}
      >
        {done ? <Ionicons name="checkmark" size={14} color={palette.brandInk} /> : null}
      </Pressable>
      <Pressable onPress={onPress} disabled={!onPress} style={styles.taskBody}>
        <AppText variant="bodyMedium" numberOfLines={2} style={done ? styles.taskDone : undefined} tone={done ? 'faint' : 'default'}>
          {task.title}
        </AppText>
        <View style={styles.taskMeta}>
          <Ionicons name={due === 'overdue' ? 'alert-circle-outline' : 'calendar-outline'} size={12} color={due === 'overdue' ? palette.red : palette.textFaint} />
          <AppText variant="caption" color={due === 'overdue' && !done ? palette.red : palette.textFaint}>
            {dueLabel}
          </AppText>
          {showStudent ? (
            <>
              <View style={styles.metaDot} />
              <AppText variant="caption" tone="faint" numberOfLines={1} style={styles.taskStudent}>
                {showStudent}
              </AppText>
            </>
          ) : null}
          {task.priority === 'high' && !done ? (
            <>
              <View style={styles.metaDot} />
              <AppText variant="caption" tone="brand">
                {t('priority.high')}
              </AppText>
            </>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

export function ThreadRow({ item, accountId, onPress }: { item: ThreadSummary; accountId: string; onPress: () => void }) {
  const { locale } = useLocale();
  const { t } = useTranslation();
  const relative = useRelativeLabel();
  const unread = item.thread.unreadFor.includes(accountId);
  const last = item.lastMessage;
  const participant = item.student.userId === accountId ? item.staff : item.student;
  const participantName = participant ? `${participant.firstName} ${participant.lastName}` : t('roles.staff');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${participantName}, ${item.thread.subject}`}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.05)' }}
      style={({ pressed }) => [styles.threadRow, pressed && styles.pressed]}
    >
      <Avatar firstName={participant?.firstName ?? t('roles.staff')} lastName={participant?.lastName} size={42} />
      <View style={styles.threadBody}>
        <View style={styles.threadTop}>
          <AppText variant="bodyMedium" numberOfLines={1} style={styles.threadName}>
            {participantName}
          </AppText>
          <AppText variant="caption" tone="faint">
            {relative(item.thread.lastMessageAt)}
          </AppText>
        </View>
        <AppText variant="caption" tone={unread ? 'default' : 'muted'} numberOfLines={1}>
          {item.thread.subject}
        </AppText>
        {last ? (
          <AppText variant="caption" tone="faint" numberOfLines={1}>
            {last.senderRole === 'staff' ? `${item.staff?.firstName ?? t('roles.staff')}: ` : ''}
            {last.body}
          </AppText>
        ) : null}
      </View>
      {unread ? <View style={styles.unreadDot} /> : null}
      {last ? (
        <AppText variant="micro" tone="faint" style={styles.threadTime}>
          {formatTime(last.createdAt, locale)}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const timelineTone: Record<TimelineItem['kind'], string> = {
  created: palette.slate,
  status: palette.blue,
  document: palette.violet,
  note: palette.textFaint,
  message: palette.teal,
  offer: palette.green,
};

export function Timeline({ items }: { items: TimelineItem[] }) {
  const { locale } = useLocale();
  return (
    <View>
      {items.map((item, index) => {
        const tone = timelineTone[item.kind] ?? palette.slate;
        const isLast = index === items.length - 1;
        return (
          <View key={item.id} style={styles.timelineRow}>
            <View style={styles.timelineRail}>
              <View style={[styles.timelineDot, { backgroundColor: tone }]} />
              {!isLast ? <View style={styles.timelineLine} /> : null}
            </View>
            <View style={[styles.timelineBody, isLast && styles.timelineBodyLast]}>
              <View style={styles.timelineTop}>
                <AppText variant="bodyMedium" numberOfLines={2} style={styles.timelineTitle}>
                  {item.title}
                </AppText>
                <AppText variant="caption" tone="faint">
                  {formatDate(item.at, locale, 'short')}
                </AppText>
              </View>
              {item.detail ? (
                <AppText variant="caption" tone="muted" numberOfLines={3}>
                  {item.detail}
                </AppText>
              ) : null}
              {item.actor ? (
                <AppText variant="caption" tone="faint">
                  {item.actor}
                </AppText>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  logoPlate: { backgroundColor: '#EFEAE1', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  appCard: { gap: spacing.lg, padding: spacing.xl },
  appTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  appTitle: { flex: 1, gap: 1 },
  appMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  appStatus: { marginStart: 'auto' },
  appFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  appFooterText: { flex: 1 },
  advisorChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: palette.textFaint, opacity: 0.6 },
  uniCard: { gap: spacing.lg },
  uniTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  uniBody: { flex: 1, gap: 2 },
  saveButton: { padding: 2 },
  uniTags: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  docRow: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl, gap: spacing.sm },
  docMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  docNote: { marginStart: 38 + spacing.lg },
  docIcon: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  docBody: { flex: 1, gap: 1 },
  docTrailing: { alignItems: 'flex-end', gap: 6 },
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl },
  studentBody: { flex: 1, gap: 1 },
  studentMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  studentTrailing: { alignItems: 'flex-end', gap: 4 },
  taskRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: palette.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxDone: { backgroundColor: palette.brand, borderColor: palette.brand },
  taskBody: { flex: 1, gap: 3 },
  taskDone: { textDecorationLine: 'line-through' },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  taskStudent: { flexShrink: 1 },
  threadRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl },
  threadBody: { flex: 1, gap: 1 },
  threadTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  threadName: { flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.brand },
  threadTime: { marginStart: spacing.xs },
  timelineRow: { flexDirection: 'row', gap: spacing.lg },
  timelineRail: { width: 12, alignItems: 'center' },
  timelineDot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
  timelineLine: { flex: 1, width: 1, backgroundColor: palette.border, marginTop: 3 },
  timelineBody: { flex: 1, paddingBottom: spacing.xl, gap: 2 },
  timelineBodyLast: { paddingBottom: 0 },
  timelineTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md },
  timelineTitle: { flex: 1 },
});
