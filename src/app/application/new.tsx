import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { LayoutAnimation, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { universityCampusImages, UniversityCampusPhoto } from '@/components/domain/university-campus';
import { UniversityLogo } from '@/components/domain/cards';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { SelectField } from '@/components/ui/form';
import { ScrollScreen, StickyFooter } from '@/components/ui/screen';
import { Divider } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useSaveApplication } from '@/data/mutations';
import { useApplication, useConfig, usePrograms, useUniversities } from '@/data/queries';
import { useCurrentStudent } from '@/data/store';
import { formatMoney } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

export default function NewApplicationScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { draftId, universityId: paramUniversityId, programId: paramProgramId } = useLocalSearchParams<{
    draftId?: string;
    universityId?: string;
    programId?: string;
  }>();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const toast = useToast();
  const reducedMotion = useReducedMotion();
  const student = useCurrentStudent();
  const universities = useUniversities();
  const { data: config } = useConfig();
  const draft = useApplication(draftId);
  const saveApplication = useSaveApplication();

  const [step, setStep] = useState(0);
  const [universityId, setUniversityId] = useState<string>(paramUniversityId ?? '');
  const [programId, setProgramId] = useState<string>(paramProgramId ?? '');
  const [intake, setIntake] = useState<string>('');
  const programs = usePrograms(universityId ? { universityId } : {});

  const transition = (next: number) => {
    if (!reducedMotion && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep(next);
  };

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
  const cancel = () => router.canGoBack() ? router.back() : router.replace('/');

  const submit = async (status: 'draft' | 'submitted') => {
    if (!student || !program || !university || saveApplication.isPending) return;
    try {
      const applicationId = await saveApplication.mutateAsync({
        draftId,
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
      router.replace(`/application/${applicationId}`);
    } catch {
      toast.show(t('applications.submitFailed'));
    }
  };

  if (!student) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={styles.safe}>
          <View style={styles.header}><Button label={t('common.cancel')} variant="ghost" onPress={cancel} haptic="none" /></View>
          <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
        </SafeAreaView>
      </>
    );
  }

  const stepLabels = [t('applications.stepProgram'), t('applications.stepDetails'), t('applications.stepReview')];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <Button label={t('common.cancel')} variant="ghost" size="sm" onPress={cancel} haptic="none" />
          <AppText variant="caption" tone="muted">{step + 1} / {stepLabels.length}</AppText>
        </View>
        <View style={styles.stepper}>
          {stepLabels.map((label, index) => (
            <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: index === step, disabled: index > step }} disabled={index > step} onPress={() => transition(index)} style={styles.stepItem}>
              <View style={[styles.stepBar, { backgroundColor: index <= step ? palette.brand : palette.border }]} />
              <AppText variant="micro" tone={index === step ? 'brand' : 'faint'} numberOfLines={1}>{index + 1} · {label}</AppText>
            </Pressable>
          ))}
        </View>

        <ScrollScreen bottomInset={false} contentStyle={styles.content}>
          <AppText variant="title" weight="bold">{stepLabels[step]}</AppText>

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
                  if (!reducedMotion && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setUniversityId(value);
                  setProgramId('');
                  setIntake('');
                }}
              />
              {university ? (
                universityCampusImages(university.logo).length ? (
                  <View style={styles.campusPreview}>
                    <UniversityCampusPhoto logo={university.logo} style={StyleSheet.absoluteFill} accessibilityLabel={t('universities.campusPhoto', { name: locale === 'ar' ? university.nameAr : university.name })} />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.82)']} style={StyleSheet.absoluteFill} />
                    <View style={styles.campusCaption}>
                      <AppText variant="heading" color="#FFFFFF" numberOfLines={2}>{locale === 'ar' ? university.nameAr : university.name}</AppText>
                      <AppText variant="caption" color="#DAE4DE">{university.city} · {university.country}</AppText>
                    </View>
                  </View>
                ) : <View style={styles.universityPreview}>
                  <UniversityLogo logo={university.logo} size={48} />
                  <View style={styles.previewText}>
                    <AppText variant="bodyMedium" numberOfLines={1}>{locale === 'ar' ? university.nameAr : university.name}</AppText>
                    <AppText variant="caption" tone="muted">{university.city} · {university.country}</AppText>
                  </View>
                </View>
              ) : null}
              <SelectField
                label={t('applications.chooseProgram')}
                value={programId || null}
                placeholder={universityId ? t('applications.chooseProgram') : t('applications.chooseUniversity')}
                disabled={!universityId}
                searchable
                options={(programs.data ?? []).map((entry) => ({
                  value: entry.id,
                  label: locale === 'ar' ? entry.nameAr : entry.name,
                  hint: `${t(`degree.${entry.degree}`)} · ${t('universities.years', { count: entry.durationYears })} · ${t(`studyLanguage.${entry.language}`)}`,
                }))}
                onSelect={(value) => {
                  const selected = programs.data?.find((entry) => entry.id === value);
                  setProgramId(value);
                  setIntake(selected?.intakes[0] ?? '');
                }}
              />
              {program ? (
                <View style={styles.programPreview}>
                  <AppText variant="heading" numberOfLines={2}>{locale === 'ar' ? program.nameAr : program.name}</AppText>
                  <AppText variant="caption" tone="muted">{t(`degree.${program.degree}`)} · {t('universities.years', { count: program.durationYears })} · {t(`studyLanguage.${program.language}`)}</AppText>
                  <AppText variant="bodyMedium" tone="brand">{formatMoney(program.tuitionFromUsd, locale)} / year</AppText>
                </View>
              ) : null}
            </>
          ) : null}

          {step === 1 && program && university ? (
            <>
              <View style={styles.programPreview}>
                <AppText variant="caption" tone="muted">{locale === 'ar' ? university.nameAr : university.name}</AppText>
                <AppText variant="heading" numberOfLines={2}>{locale === 'ar' ? program.nameAr : program.name}</AppText>
                <AppText variant="caption" tone="brand">{formatMoney(program.tuitionFromUsd, locale)} / year</AppText>
              </View>
              <View style={styles.intakeBlock}>
                <AppText variant="label" tone="muted">{t('applications.intake')}</AppText>
                <View style={styles.intakeOptions}>
                  {program.intakes.map((option) => (
                    <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: intake === option }} onPress={() => setIntake(option)} style={[styles.intakeOption, intake === option && styles.intakeOptionSelected]}>
                      <AppText variant="bodyMedium" color={intake === option ? palette.textInverse : palette.text}>{option}</AppText>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={styles.requirements}>
                <View style={styles.requirementsHeading}>
                  <AppText variant="heading">{t('applications.requirements')}</AppText>
                  <AppText variant="caption" tone="muted">{requirements.filter((entry) => entry.required).length}</AppText>
                </View>
                {requirements.map((requirement, index) => (
                  <View key={requirement.id} style={[styles.requirementRow, index > 0 && styles.requirementDivider]}>
                    <View style={[styles.requirementMark, { backgroundColor: requirement.required ? palette.brand : palette.border }]} />
                    <View style={styles.requirementText}>
                      <AppText variant="bodyMedium" numberOfLines={1}>{t(requirement.labelKey)}</AppText>
                      {requirement.descriptionKey ? <AppText variant="caption" tone="muted" numberOfLines={2}>{t(requirement.descriptionKey)}</AppText> : null}
                    </View>
                    <AppText variant="micro" tone={requirement.required ? 'brand' : 'muted'}>{requirement.required ? t('common.required') : t('common.optional')}</AppText>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {step === 2 && program && university ? (
            <>
              <View style={styles.reviewSummary}>
                <View style={styles.reviewUniversity}>
                  <UniversityLogo logo={university.logo} size={48} />
                  <View style={styles.previewText}>
                    <AppText variant="bodyMedium" numberOfLines={2}>{locale === 'ar' ? university.nameAr : university.name}</AppText>
                    <AppText variant="caption" tone="muted">{university.city} · {university.country}</AppText>
                  </View>
                </View>
                <Divider />
                <View style={styles.reviewLine}>
                  <AppText variant="caption" tone="muted">{t('applications.program')}</AppText>
                  <AppText variant="bodyMedium" align="end" numberOfLines={2} style={styles.reviewValue}>{locale === 'ar' ? program.nameAr : program.name}</AppText>
                </View>
                <View style={styles.reviewLine}>
                  <AppText variant="caption" tone="muted">{t('applications.intake')}</AppText>
                  <AppText variant="bodyMedium" align="end" style={styles.reviewValue}>{intake}</AppText>
                </View>
                <View style={styles.reviewLine}>
                  <AppText variant="caption" tone="muted">{t('applications.tuition')}</AppText>
                  <AppText variant="bodyMedium" align="end" tone="brand" style={styles.reviewValue}>{formatMoney(program.tuitionFromUsd, locale)} / year</AppText>
                </View>
                <View style={styles.reviewLine}>
                  <AppText variant="caption" tone="muted">{t('roles.student')}</AppText>
                  <AppText variant="bodyMedium" align="end" numberOfLines={1} style={styles.reviewValue}>{student.firstName} {student.lastName}</AppText>
                </View>
              </View>
              <AppText variant="caption" tone="muted">{t('applications.submitHint')}</AppText>
            </>
          ) : null}
        </ScrollScreen>

        <StickyFooter style={styles.footer}>
          <View style={styles.footerRow}>
            {step > 0 ? <Button label={t('common.back')} variant="secondary" onPress={() => transition(step - 1)} style={styles.footerButton} /> : null}
            {step < 2 ? (
              <Button label={t('common.next')} disabled={!canContinue} onPress={() => transition(step + 1)} style={styles.footerButton} />
            ) : (
              <>
                <Button label={t('applications.saveDraft')} variant="secondary" onPress={() => { void submit('draft'); }} loading={saveApplication.isPending} style={styles.footerButton} />
                <Button label={t('common.submit')} onPress={() => { void submit('submitted'); }} loading={saveApplication.isPending} style={styles.footerButton} />
              </>
            )}
          </View>
        </StickyFooter>
      </SafeAreaView>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  stepper: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  stepItem: { flex: 1, gap: spacing.xs },
  stepBar: { height: 3, borderRadius: radius.pill },
  content: { paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing['2xl'] },
  universityPreview: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  campusPreview: { height: 184, borderRadius: radius.xl, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: palette.surfaceRaised },
  campusCaption: { padding: spacing.xl, gap: spacing.xs },
  previewText: { flex: 1, gap: 2 },
  programPreview: { gap: spacing.sm, paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border },
  intakeBlock: { gap: spacing.md },
  intakeOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  intakeOption: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.xl, borderRadius: radius.pill, backgroundColor: palette.surfaceRaised },
  intakeOptionSelected: { backgroundColor: palette.text },
  requirements: { gap: spacing.md },
  requirementsHeading: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  requirementRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  requirementDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  requirementMark: { width: 7, height: 7, borderRadius: 4 },
  requirementText: { flex: 1, gap: 2 },
  reviewSummary: { gap: spacing.lg },
  reviewUniversity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reviewLine: { minHeight: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.lg },
  reviewValue: { flex: 1 },
  footer: { paddingTop: spacing.md },
  footerRow: { flexDirection: 'row', gap: spacing.md },
  footerButton: { flex: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
