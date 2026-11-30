import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { MonthGrid } from '@/components/domain/month-grid';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Avatar, Card, Chip, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useRequestAppointment, useUpdateAppointmentStatus } from '@/data/mutations';
import { useAppointments, useStudentHome, useTasks } from '@/data/queries';
import { useCurrentStaff, useCurrentStudent, useSession } from '@/data/store';
import type { Appointment, AppointmentMode } from '@/domain/types';
import { formatDate, formatTime } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

const times = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

export default function CalendarScreen() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const session = useSession((state) => state.session);
  const student = useCurrentStudent();
  const staff = useCurrentStaff();
  const { data: appointments, isLoading } = useAppointments();
  const { data: tasks } = useTasks();
  const { data: home } = useStudentHome();
  const requestAppointment = useRequestAppointment();
  const updateStatus = useUpdateAppointmentStatus();

  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [requestOpen, setRequestOpen] = useState(false);
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);

  const [title, setTitle] = useState(t('messages.requestAppointment'));
  const [mode, setMode] = useState<AppointmentMode>('online');
  const [slotDate, setSlotDate] = useState(() => new Date(Date.now() + 86_400_000));
  const [slotTime, setSlotTime] = useState('10:00');
  const [notes, setNotes] = useState('');

  const marked = useMemo(() => {
    const set = new Set<string>();
    (appointments ?? []).forEach((appointment) => set.add(new Date(appointment.startsAt).toDateString()));
    (tasks ?? []).forEach((task) => set.add(new Date(task.dueAt).toDateString()));
    return set;
  }, [appointments, tasks]);

  const dayAppointments = (appointments ?? []).filter((appointment) => new Date(appointment.startsAt).toDateString() === selected.toDateString());
  const dayTasks = (tasks ?? []).filter((task) => new Date(task.dueAt).toDateString() === selected.toDateString());
  const modeLabel = (value: AppointmentMode) =>
    value === 'online' ? t('calendar.modeOnline') : value === 'in_person' ? t('calendar.modeInPerson') : t('calendar.modePhone');
  const isStudent = session?.role === 'student';
  const advisorId = student?.assignedStaffId ?? staff?.id ?? 'stf_01';

  const submitRequest = async () => {
    if (!student) return;
    const [hours, minutes] = slotTime.split(':').map(Number);
    const startsAt = new Date(slotDate);
    startsAt.setHours(hours, minutes, 0, 0);
    await requestAppointment.mutateAsync({
      title: title || t('messages.requestAppointment'),
      studentId: student.id,
      staffId: advisorId,
      mode,
      startsAt: startsAt.toISOString(),
      durationMinutes: 30,
      notes: notes || undefined,
    });
    setRequestOpen(false);
    setNotes('');
    toast.show(t('calendar.requested'));
  };

  const nextDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);
    return date;
  });

  return (
    <>
      <Stack.Screen options={{ title: t('calendar.title') }} />
      <ScrollScreen>
        <Card>
          <MonthGrid cursor={cursor} onChangeMonth={setCursor} marked={marked} selected={selected} onSelect={setSelected} />
        </Card>

        <View>
          <SectionHeader
            title={formatDate(selected.toISOString(), locale, 'long')}
            actionLabel={isStudent ? t('calendar.requestTitle') : undefined}
            onAction={isStudent ? () => setRequestOpen(true) : undefined}
          />
          <Card padded={false}>
            {dayAppointments.length ? (
              dayAppointments.map((appointment, index) => (
                <View key={appointment.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.appointmentRow}>
                    <View style={styles.timeBadge}>
                      <AppText variant="caption" weight="semibold">
                        {formatTime(appointment.startsAt, locale)}
                      </AppText>
                    </View>
                    <View style={styles.appointmentBody}>
                      <AppText variant="bodyMedium" numberOfLines={1}>
                        {appointment.title}
                      </AppText>
                      <AppText variant="caption" tone="faint" numberOfLines={1}>
                        {modeLabel(appointment.mode)}
                        {appointment.location ? ` · ${appointment.location}` : ''}
                      </AppText>
                    </View>
                    <StatusPill
                      label={t(`appointmentStatus.${appointment.status}`)}
                      tone={appointment.status === 'confirmed' ? 'success' : appointment.status === 'requested' ? 'brand' : 'neutral'}
                      size="sm"
                    />
                    {!isStudent ? (
                      <Button label={t('common.open')} size="sm" variant="secondary" onPress={() => setActiveAppointment(appointment)} />
                    ) : null}
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <AppText variant="caption" tone="muted">
                  {t('calendar.noUpcoming')}
                </AppText>
              </View>
            )}
          </Card>
        </View>

        <View>
          <SectionHeader title={t('calendar.deadlines')} />
          <Card padded={false}>
            {dayTasks.length ? (
              dayTasks.map((task, index) => (
                <View key={task.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.taskRow}>
                    <Ionicons name={task.status === 'done' ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={task.status === 'done' ? palette.green : palette.textFaint} />
                    <View style={styles.appointmentBody}>
                      <AppText variant="bodyMedium" numberOfLines={2}>
                        {task.title}
                      </AppText>
                      <AppText variant="caption" tone="faint">
                        {t(`taskKind.${task.kind}`)}
                      </AppText>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyRow}>
                <AppText variant="caption" tone="muted">
                  {t('calendar.noUpcomingHint')}
                </AppText>
              </View>
            )}
          </Card>
        </View>

        {home?.advisor && isStudent ? (
          <Card style={styles.advisor}>
            <Avatar firstName={home.advisor.firstName} lastName={home.advisor.lastName} size={38} />
            <View style={styles.appointmentBody}>
              <AppText variant="caption" tone="faint">
                {t('calendar.with')}
              </AppText>
              <AppText variant="bodyMedium">
                {home.advisor.firstName} {home.advisor.lastName}
              </AppText>
            </View>
            <Button label={t('calendar.requestTitle')} size="sm" variant="secondary" onPress={() => setRequestOpen(true)} />
          </Card>
        ) : null}
      </ScrollScreen>

      <AppSheet visible={requestOpen} onClose={() => setRequestOpen(false)} title={t('calendar.requestTitle')}>
        <Field label={t('messages.subject')} value={title} onChangeText={setTitle} placeholder={t('messages.requestAppointment')} />
        <View style={{ gap: spacing.md }}>
          <AppText variant="label" tone="muted">
            {t('calendar.mode')}
          </AppText>
          <View style={styles.chipRow}>
            {(['online', 'in_person', 'phone'] as AppointmentMode[]).map((value) => (
              <Chip
                key={value}
                label={modeLabel(value)}
                selected={mode === value}
                onPress={() => setMode(value)}
              />
            ))}
          </View>
        </View>
        <View style={{ gap: spacing.md }}>
          <AppText variant="label" tone="muted">
            {t('tasks.dueDate')}
          </AppText>
          <View style={styles.chipRow}>
            {nextDays.map((date) => (
              <Chip
                key={date.toDateString()}
                label={formatDate(date.toISOString(), locale, 'short')}
                selected={date.toDateString() === slotDate.toDateString()}
                onPress={() => setSlotDate(date)}
              />
            ))}
          </View>
        </View>
        <View style={{ gap: spacing.md }}>
          <AppText variant="label" tone="muted">
            {t('calendar.mode')}
          </AppText>
          <View style={styles.chipRow}>
            {times.map((value) => (
              <Chip key={value} label={value} selected={slotTime === value} onPress={() => setSlotTime(value)} />
            ))}
          </View>
        </View>
        <Field label={t('calendar.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('calendar.notes')} />
        <Button label={t('calendar.requestTitle')} onPress={() => { void submitRequest(); }} loading={requestAppointment.isPending} fullWidth />
        <AppText variant="caption" tone="faint" align="center">
          {t('calendar.requestedBody')}
        </AppText>
      </AppSheet>

      <AppSheet visible={Boolean(activeAppointment)} onClose={() => setActiveAppointment(null)} title={activeAppointment?.title}>
        {activeAppointment ? (
          <View style={{ gap: spacing.lg }}>
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="bodyMedium">{formatDate(activeAppointment.startsAt, locale, 'long')}</AppText>
              <AppText variant="caption" tone="muted">
                {formatTime(activeAppointment.startsAt, locale)} · {activeAppointment.durationMinutes} min
              </AppText>
              <StatusPill
                label={t(`appointmentStatus.${activeAppointment.status}`)}
                tone={activeAppointment.status === 'confirmed' ? 'success' : 'brand'}
                size="sm"
              />
            </Card>
            <Button
              label={t('calendar.confirm')}
              onPress={() => {
                updateStatus.mutate({ id: activeAppointment.id, status: 'confirmed' }, { onSuccess: () => { setActiveAppointment(null); toast.show(t('calendar.confirm')); } });
              }}
              fullWidth
            />
            <Button
              label={t('calendar.complete')}
              variant="secondary"
              onPress={() => {
                updateStatus.mutate({ id: activeAppointment.id, status: 'completed' }, { onSuccess: () => { setActiveAppointment(null); toast.show(t('calendar.complete')); } });
              }}
              fullWidth
            />
            <Button
              label={t('calendar.cancel')}
              variant="danger"
              onPress={() => {
                updateStatus.mutate({ id: activeAppointment.id, status: 'cancelled' }, { onSuccess: () => { setActiveAppointment(null); } });
              }}
              fullWidth
            />
          </View>
        ) : null}
      </AppSheet>
    </>
  );
}

const styles = StyleSheet.create({
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: spacing.xl },
  appointmentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  timeBadge: { paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: 8, backgroundColor: palette.surfaceRaised },
  appointmentBody: { flex: 1, gap: 1 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  emptyRow: { padding: spacing.xl },
  advisor: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  chipRow: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
});
