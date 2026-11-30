import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { SelectField } from '@/components/ui/form';
import { ScrollScreen, StickyFooter } from '@/components/ui/screen';
import { Card, Divider, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useSaveApplication } from '@/data/mutations';
import { useApplication, useConfig, usePrograms, useUniversities } from '@/data/queries';
import { useCurrentStudent, useSession } from '@/data/store';
import { formatMoney } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

export default function NewApplicationScreen() {
  const router = useRouter();
  const { draftId, universityId: paramUniversityId, programId: paramProgramId } = useLocalSearchParams<{
    draftId?: string;
    universityId?: string;
    programId?: string;
  }>();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const student = useCurrentStudent();
  const session = useSession((state) => state.session);
  const universities = useUniversities();
  const { data: config } = useConfig();
  const draft = useApplication(draftId);
  const saveApplication = useSaveApplication();

  const [step, setStep] = useState(0);
  const [universityId, setUniversityId] = useState<string>(paramUniversityId ?? '');
  const [programId, setProgramId] = useState<string>(paramProgramId ?? '');
  const [intake, setIntake] = useState<string>('');

  const programs = usePrograms(universityId ? { universityId } : {});

  useEffect(() => {
    if (draft.data && !universityId && !programId) {
      setUniversityId(draft.data.application.universityId);
      setProgramId(draft.data.application.programId);
      setIntake(draft.data.application.intake);
    }
  }, [draft.data, universityId, programId]);

  const university = universities.data?.find((entry) => entry.id === universityId);
  const program = programs.data?.find((entry) => entry.id === programId);

  useEffect(() => {
    if (program && !intake) setIntake(program.intakes[0] ?? '');
  }, [program, intake]);
  const requirements = useMemo(
    () => (config?.requirements ?? []).filter((requirement) => requirement.active && program && requirement.appliesTo.includes(program.degree)),
    [config, program],
  );

  const canContinue = step === 0 ? Boolean(university && program) : step === 1 ? Boolean(intake) : Boolean(program);

  const submit = async (status: 'draft' | 'submitted') => {
    if (!student || !program || !university) return;
    const id = await saveApplication.mutateAsync({
      draftId: draftId,
      studentId: student.id,
      programId: program.id,
      universityId: university.id,
      intake,
      status,
    });
    if (status === 'draft') {
      toast.show(t('applications.draftSaved'));
      router.back();
      return;
    }
    toast.show(t('applications.submitted'));
    router.replace(`/application/${id}`);
  };

  if (!student) {
    return (
      <>
        <Stack.Screen options={{ title: t('applications.newApplication') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: draftId ? t('applications.editDraft') : t('applications.newApplication'),
          headerLeft: () => (
            <Button label={t('common.cancel')} variant="ghost" size="sm" onPress={() => router.back()} haptic="none" />
          ),
        }}
      />
      <View style={styles.root}>
        <View style={styles.steps}>
          {[t('applications.stepProgram'), t('applications.stepDetails'), t('applications.stepReview')].map((entry, index) => (
            <View key={entry} style={styles.stepItem}>
              <View style={[styles.stepBar, { backgroundColor: index <= step ? palette.brand : palette.border }]} />
              <AppText variant="micro" tone={index <= step ? 'brand' : 'faint'} numberOfLines={1}>
                {entry}
              </AppText>
            </View>
          ))}
        </View>

        <ScrollScreen bottomInset={false}>
          {step === 0 ? (
            <>
              <SelectField
                label={t('applications.chooseUniversity')}
                value={universityId || null}
                placeholder={t('universities.title')}
                searchable
                options={(universities.data ?? []).map((entry) => ({
                  value: entry.id,
                  label: locale === 'ar' ? entry.nameAr : entry.name,
                  hint: `${entry.city} · ${t('universities.tuitionFrom', { amount: entry.tuitionFromUsd })}`,
                }))}
                onSelect={(value) => {
                  setUniversityId(value);
                  setProgramId('');
                  setIntake('');
                }}
              />
              {university ? (
                <Card style={styles.uniCard}>
                  <UniversityLogo logo={university.logo} size={40} />
                  <View style={styles.uniBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {locale === 'ar' ? university.nameAr : university.name}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={1}>
                      {university.city} · {university.country}
                    </AppText>
                  </View>
                </Card>
              ) : null}
              <SelectField
                label={t('applications.chooseProgram')}
                value={programId || null}
                placeholder={universityId ? t('applications.chooseProgram') : t('applications.chooseUniversity')}
                disabled={!universityId}
                searchable
                options={(programs.data ?? []).map((entry) => ({
                  value: entry.id,
                  label: `${locale === 'ar' ? entry.nameAr : entry.name}`,
                  hint: `${t(`degree.${entry.degree}`)} · ${t('universities.years', { count: entry.durationYears }).replace(/ /g, '\u00a0')} · ${t(`studyLanguage.${entry.language}`)}`,
                }))}
                onSelect={(value) => {
                  setProgramId(value);
                  const selected = programs.data?.find((entry) => entry.id === value);
                  setIntake(selected?.intakes[0] ?? '');
                }}
              />
              {!universityId ? (
                <AppText variant="caption" tone="faint">
                  {t('universities.catalogNote')}
                </AppText>
              ) : null}
            </>
          ) : null}

          {step === 1 && program && university ? (
            <>
              <Card style={styles.summaryCard}>
                <AppText variant="micro" tone="faint">
                  {t('applications.program').toUpperCase()}
                </AppText>
                <AppText variant="heading" numberOfLines={2}>
                  {locale === 'ar' ? program.nameAr : program.name}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {locale === 'ar' ? university.nameAr : university.name} · {t(`degree.${program.degree}`)} · {formatMoney(program.tuitionFromUsd, locale)}
                </AppText>
              </Card>

              <SelectField
                label={t('applications.intake')}
                value={intake || null}
                placeholder={t('applications.intake')}
                options={program.intakes.map((value) => ({ value, label: value }))}
                onSelect={setIntake}
              />

              <View>
                <SectionHeader title={t('applications.requirements')} meta={t('universities.requirementsNote')} />
                <Card padded={false}>
                  {requirements.map((requirement, index) => (
                    <View key={requirement.id}>
                      {index > 0 ? <Divider inset={spacing.xl} /> : null}
                      <View style={styles.requirementRow}>
                        <Ionicons name="document-outline" size={16} color={requirement.required ? palette.brand : palette.textFaint} />
                        <View style={styles.requirementBody}>
                          <AppText variant="bodyMedium" numberOfLines={1}>
                            {t(requirement.labelKey)}
                          </AppText>
                          {requirement.descriptionKey ? (
                            <AppText variant="caption" tone="faint" numberOfLines={2}>
                              {t(requirement.descriptionKey)}
                            </AppText>
                          ) : null}
                        </View>
                        <AppText variant="caption" tone={requirement.required ? 'brand' : 'faint'}>
                          {requirement.required ? t('common.required') : t('common.optional')}
                        </AppText>
                      </View>
                    </View>
                  ))}
                </Card>
              </View>
            </>
          ) : null}

          {step === 2 && program && university ? (
            <>
              <Card style={styles.reviewCard}>
                <SectionHeader title={t('applications.reviewTitle')} meta={t('applications.submitHint')} style={styles.noMargin} />
                <View style={styles.reviewRow}>
                  <AppText variant="caption" tone="muted">
                    {t('applications.university')}
                  </AppText>
                  <AppText variant="caption" numberOfLines={1} style={styles.reviewValue}>
                    {locale === 'ar' ? university.nameAr : university.name}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.reviewRow}>
                  <AppText variant="caption" tone="muted">
                    {t('applications.program')}
                  </AppText>
                  <AppText variant="caption" numberOfLines={1} style={styles.reviewValue}>
                    {locale === 'ar' ? program.nameAr : program.name}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.reviewRow}>
                  <AppText variant="caption" tone="muted">
                    {t('applications.intake')}
                  </AppText>
                  <AppText variant="caption" numberOfLines={1} style={styles.reviewValue}>
                    {intake}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.reviewRow}>
                  <AppText variant="caption" tone="muted">
                    {t('roles.student')}
                  </AppText>
                  <AppText variant="caption" numberOfLines={1} style={styles.reviewValue}>
                    {student.firstName} {student.lastName}
                  </AppText>
                </View>
                <Divider />
                <View style={styles.reviewRow}>
                  <AppText variant="caption" tone="muted">
                    {t('applications.assignedTo')}
                  </AppText>
                  <AppText variant="caption" numberOfLines={1} style={styles.reviewValue}>
                    {draft.data?.advisor ? `${draft.data.advisor.firstName} ${draft.data.advisor.lastName}` : t('common.unknown')}
                  </AppText>
                </View>
              </Card>
            </>
          ) : null}
        </ScrollScreen>

        <StickyFooter>
          <View style={styles.footerRow}>
            {step > 0 ? (
              <Button label={t('common.back')} variant="secondary" onPress={() => setStep(step - 1)} style={styles.footerButton} />
            ) : null}
            {step < 2 ? (
              <Button
                label={t('common.next')}
                disabled={!canContinue}
                onPress={() => setStep(step + 1)}
                style={styles.footerButton}
              />
            ) : (
              <>
                <Button
                  label={t('applications.saveDraft')}
                  variant="secondary"
                  onPress={() => { void submit('draft'); }}
                  loading={saveApplication.isPending}
                  style={styles.footerButton}
                />
                <Button
                  label={t('common.submit')}
                  onPress={() => { void submit('submitted'); }}
                  loading={saveApplication.isPending}
                  style={styles.footerButton}
                />
              </>
            )}
          </View>
          {session?.role !== 'student' ? (
            <AppText variant="caption" tone="faint" align="center">
              {t('app.demoBanner')}
            </AppText>
          ) : null}
        </StickyFooter>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ink },
  steps: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  stepItem: { flex: 1, gap: 5 },
  stepBar: { height: 3, borderRadius: 2 },
  uniCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  uniBody: { flex: 1, gap: 1 },
  summaryCard: { gap: spacing.sm },
  requirementRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  requirementBody: { flex: 1, gap: 1 },
  reviewCard: { gap: spacing.md },
  noMargin: { marginBottom: spacing.xs },
  reviewRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  reviewValue: { flex: 1, textAlign: 'right' },
  footerRow: { flexDirection: 'row', gap: spacing.lg },
  footerButton: { flex: 1 },
});
