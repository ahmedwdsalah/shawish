import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { FormField, FormSelectField } from '@/components/ui/form';
import { AppSheet } from '@/components/ui/sheet';
import { Chip } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useCreateTask } from '@/data/mutations';
import { useStudents } from '@/data/queries';
import type { Task } from '@/domain/types';
import { formatDate } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { spacing } from '@/theme/tokens';

interface FormValues {
  title: string;
  description: string;
  dueDate: string;
  priority: Task['priority'];
  kind: Task['kind'];
  studentId: string;
}

const dayOffsets = [0, 1, 3, 7, 14];

export function TaskFormSheet({
  visible,
  onClose,
  studentId,
  applicationId,
}: {
  visible: boolean;
  onClose: () => void;
  studentId?: string;
  applicationId?: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const createTask = useCreateTask();
  const students = useStudents();

  const schema = useMemo(
    () =>
      z.object({
        title: z.string().min(3, t('validation.min')),
        description: z.string(),
        dueDate: z.string().min(1, t('validation.required')),
        priority: z.enum(['low', 'normal', 'high']),
        kind: z.enum(['follow_up', 'document', 'deadline', 'appointment', 'review']),
        studentId: z.string(),
      }),
    [t],
  );

  const defaults: FormValues = {
    title: '',
    description: '',
    dueDate: new Date(Date.now() + 86_400_000).toISOString(),
    priority: 'normal',
    kind: 'follow_up',
    studentId: studentId ?? '',
  };

  const { control, handleSubmit, reset, watch, setValue, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  const dueDate = watch('dueDate');
  const activeOffset = dayOffsets.find((offset) => {
    const target = new Date();
    target.setDate(target.getDate() + offset);
    return target.toDateString() === new Date(dueDate).toDateString();
  });

  const submit = handleSubmit(async (values) => {
    await createTask.mutateAsync({
      title: values.title,
      description: values.description || undefined,
      kind: values.kind,
      priority: values.priority,
      dueAt: values.dueDate,
      studentId: values.studentId || undefined,
      applicationId,
    });
    toast.show(t('tasks.created'));
    reset({ ...defaults, studentId: studentId ?? '' });
    onClose();
  });

  return (
    <AppSheet visible={visible} onClose={onClose} title={t('tasks.createTitle')}>
      <FormField control={control} name="title" label={t('tasks.taskTitle')} placeholder={t('tasks.taskTitlePlaceholder')} />
      <FormField control={control} name="description" label={t('tasks.description')} multiline placeholder={t('tasks.description')} />

      <View style={{ gap: spacing.md }}>
        <AppText variant="label" tone="muted">
          {t('tasks.dueDate')}
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' }}>
          {dayOffsets.map((offset) => {
            const target = new Date();
            target.setDate(target.getDate() + offset);
            target.setHours(9, 0, 0, 0);
            return (
              <Chip
                key={offset}
                label={formatDate(target.toISOString(), locale, 'short')}
                selected={activeOffset === offset}
                onPress={() => setValue('dueDate', target.toISOString(), { shouldValidate: true })}
              />
            );
          })}
        </View>
        <AppText variant="caption" tone="faint">
          {formatDate(dueDate, locale, 'long')}
        </AppText>
      </View>

      <FormSelectField
        control={control}
        name="priority"
        label={t('tasks.priority')}
        options={[
          { value: 'low', label: t('priority.low') },
          { value: 'normal', label: t('priority.normal') },
          { value: 'high', label: t('priority.high') },
        ]}
      />
      <FormSelectField
        control={control}
        name="kind"
        label={t('tasks.kind')}
        options={[
          { value: 'follow_up', label: t('taskKind.follow_up') },
          { value: 'document', label: t('taskKind.document') },
          { value: 'deadline', label: t('taskKind.deadline') },
          { value: 'appointment', label: t('taskKind.appointment') },
          { value: 'review', label: t('taskKind.review') },
        ]}
      />
      {!studentId ? (
        <FormSelectField
          control={control}
          name="studentId"
          label={t('tasks.forStudent')}
          placeholder={t('common.optional')}
          searchable
          options={(students.data ?? []).map((entry) => ({
            value: entry.student.id,
            label: `${entry.student.firstName} ${entry.student.lastName}`,
            hint: entry.student.city,
          }))}
        />
      ) : null}

      {formState.errors.dueDate?.message ? (
        <AppText variant="caption" tone="danger">
          {formState.errors.dueDate.message}
        </AppText>
      ) : null}

      <Button label={t('tasks.create')} onPress={() => { void submit(); }} loading={createTask.isPending} fullWidth />
      <Button label={t('common.cancel')} variant="ghost" onPress={onClose} fullWidth haptic="none" />
    </AppSheet>
  );
}
