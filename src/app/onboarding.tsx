import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { zodResolver } from '@hookform/resolvers/zod';
import { Reicon } from '@/components/ui/icon';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/surfaces';
import { Field, FormField, FormSelectField, SwitchRow } from '@/components/ui/form';
import { StickyFooter } from '@/components/ui/screen';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useUpdateStudentProfile } from '@/data/mutations';
import { useSession, useCurrentStudent } from '@/data/store';
import type { DegreeLevel, Destination, StudyLanguage } from '@/domain/types';
import { palette, radius, spacing } from '@/theme/tokens';

const steps = ['personal', 'location', 'academic', 'study', 'consent'] as const;
type Step = (typeof steps)[number];

interface FormValues {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  country: string;
  city: string;
  gender: 'male' | 'female' | 'unspecified';
  highSchool: string;
  graduationYear: string;
  gpa: string;
  gpaScale: string;
  diplomaType: string;
  destinations: Destination[];
  degreeLevel: DegreeLevel;
  fields: string[];
  studyLanguage: StudyLanguage;
  budget: string;
  consentTerms: boolean;
  consentPrivacy: boolean;
  consentMarketing: boolean;
  consentSharing: boolean;
}

const fieldOptions = [
  'Computer Engineering',
  'Software Engineering',
  'Civil Engineering',
  'Architecture',
  'Business Administration',
  'Psychology',
  'Nursing',
  'Dentistry',
  'Medicine',
  'Nutrition and Dietetics',
  'International Relations',
  'Management Information Systems',
];

const stepFields: Record<Step, (keyof FormValues)[]> = {
  personal: ['firstName', 'lastName', 'dateOfBirth', 'gender'],
  location: ['nationality', 'country', 'city'],
  academic: ['highSchool', 'graduationYear', 'gpa', 'gpaScale', 'diplomaType'],
  study: ['destinations', 'degreeLevel', 'fields', 'studyLanguage'],
  consent: [],
};

export default function OnboardingScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const student = useCurrentStudent();
  const setOnboarded = useSession((state) => state.setOnboarded);
  const updateProfile = useUpdateStudentProfile();
  const toast = useToast();
  const [stepIndex, setStepIndex] = useState(0);
  const step = steps[stepIndex];

  const schema = useMemo(
    () =>
      z.object({
        firstName: z.string().min(2, t('validation.min')),
        lastName: z.string().min(2, t('validation.min')),
        dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t('validation.required')),
        nationality: z.string().min(2, t('validation.required')),
        country: z.string().min(2, t('validation.required')),
        city: z.string().min(2, t('validation.required')),
        gender: z.enum(['male', 'female', 'unspecified']),
        highSchool: z.string().min(2, t('validation.required')),
        graduationYear: z.string().regex(/^(19|20)\d{2}$/, t('validation.required')),
        gpa: z.string().min(1, t('validation.required')),
        gpaScale: z.string().min(1, t('validation.required')),
        diplomaType: z.string().min(2, t('validation.required')),
        destinations: z.array(z.enum(['turkiye', 'northern-cyprus'])).min(1, t('validation.required')),
        degreeLevel: z.enum(['foundation', 'associate', 'bachelor', 'master', 'phd']),
        fields: z.array(z.string()).min(1, t('validation.required')),
        studyLanguage: z.enum(['english', 'turkish', 'arabic']),
        budget: z.string(),
        consentTerms: z.boolean(),
        consentPrivacy: z.boolean(),
        consentMarketing: z.boolean(),
        consentSharing: z.boolean(),
      }),
    [t],
  );

  const { control, handleSubmit, trigger, watch, setValue, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: student?.firstName ?? '',
      lastName: student?.lastName ?? '',
      dateOfBirth: student?.dateOfBirth ?? '',
      nationality: student?.nationality ?? '',
      country: student?.countryOfResidence ?? '',
      city: student?.city ?? '',
      gender: student?.gender ?? 'unspecified',
      highSchool: student?.academic.highSchool ?? '',
      graduationYear: String(student?.academic.graduationYear ?? ''),
      gpa: student?.academic.gpa ?? '',
      gpaScale: student?.academic.gpaScale ?? '100',
      diplomaType: student?.academic.diplomaType ?? '',
      destinations: student?.destinations ?? ['turkiye'],
      degreeLevel: student?.degreeLevel ?? 'bachelor',
      fields: student?.fields ?? [],
      studyLanguage: student?.studyLanguage ?? 'english',
      budget: student?.budgetUsd ? String(student.budgetUsd) : '',
      consentTerms: student?.consents.terms ?? false,
      consentPrivacy: student?.consents.privacy ?? false,
      consentMarketing: student?.consents.marketing ?? false,
      consentSharing: student?.consents.dataSharing ?? false,
    },
  });

  const destinations = watch('destinations');
  const fields = watch('fields');

  const toggleDestination = (value: Destination) => {
    const next = destinations.includes(value) ? destinations.filter((entry) => entry !== value) : [...destinations, value];
    setValue('destinations', next, { shouldValidate: true });
  };

  const toggleField = (value: string) => {
    const next = fields.includes(value) ? fields.filter((entry) => entry !== value) : [...fields, value];
    setValue('fields', next, { shouldValidate: true });
  };

  const next = async () => {
    const valid = await trigger(stepFields[step]);
    if (!valid) return;
    if (stepIndex < steps.length - 1) {
      setStepIndex(stepIndex + 1);
      return;
    }
    await submit();
  };

  const submit = handleSubmit(async (values) => {
    if (!student) return;
    if (!values.consentTerms || !values.consentPrivacy) {
      toast.show(t('validation.required'));
      return;
    }
    await updateProfile.mutateAsync({
      studentId: student.id,
      patch: {
        firstName: values.firstName,
        lastName: values.lastName,
        dateOfBirth: values.dateOfBirth,
        nationality: values.nationality,
        countryOfResidence: values.country,
        city: values.city,
        gender: values.gender,
        destinations: values.destinations,
        degreeLevel: values.degreeLevel,
        fields: values.fields,
        studyLanguage: values.studyLanguage,
        budgetUsd: values.budget ? Number(values.budget) : undefined,
        stage: 'documents',
        completion: 85,
        academic: {
          ...student.academic,
          highSchool: values.highSchool,
          graduationYear: Number(values.graduationYear),
          gpa: values.gpa,
          gpaScale: values.gpaScale,
          diplomaType: values.diplomaType,
        },
        consents: {
          terms: values.consentTerms,
          privacy: values.consentPrivacy,
          marketing: values.consentMarketing,
          dataSharing: values.consentSharing,
          updatedAt: new Date().toISOString(),
        },
      },
    });
    setOnboarded(true);
    toast.show(t('onboarding.saved'));
    router.replace('/student');
  });

  const back = () => {
    if (stepIndex === 0) {
      if (from === 'settings') router.dismissTo('/settings');
      else router.replace('/welcome');
      return;
    }
    setStepIndex(stepIndex - 1);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.top, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.stepRow}>
          {steps.map((entry, index) => (
            <Pressable
              key={entry}
              accessibilityRole="button"
              hitSlop={{ top: 10, bottom: 10 }}
              accessibilityLabel={t(`onboarding.${{ personal: 'stepPersonal', location: 'stepLocation', academic: 'stepAcademic', study: 'stepStudy', consent: 'stepConsent' }[entry]}`)}
              accessibilityState={{ selected: index === stepIndex, disabled: index > stepIndex }}
              disabled={index > stepIndex}
              onPress={() => setStepIndex(index)}
              style={styles.stepTouch}
            >
              <View style={[styles.stepBar, { backgroundColor: index <= stepIndex ? palette.brand : palette.border }]} />
            </Pressable>
          ))}
        </View>
        <AppText variant="caption" tone="faint">
          {t('common.step')} {stepIndex + 1} {t('common.of')} {steps.length}
        </AppText>
        <AppText variant="title">{t(`onboarding.${{ personal: 'stepPersonal', location: 'stepLocation', academic: 'stepAcademic', study: 'stepStudy', consent: 'stepConsent' }[step]}`)}</AppText>
      </View>

      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        bottomOffset={96}
        contentContainerStyle={[styles.body, { paddingBottom: spacing['5xl'] }]}
        showsVerticalScrollIndicator={false}
      >
        {step === 'personal' ? (
          <>
            <View style={styles.row}>
              <FormField control={control} name="firstName" label={t('onboarding.firstName')} style={styles.flex} />
              <FormField control={control} name="lastName" label={t('onboarding.lastName')} style={styles.flex} />
            </View>
            <FormField control={control} name="dateOfBirth" label={t('onboarding.dateOfBirth')} placeholder="2007-04-18" hint="YYYY-MM-DD" keyboardType="numbers-and-punctuation" />
            <FormSelectField
              control={control}
              name="gender"
              label={t('onboarding.gender')}
              options={[
                { value: 'male', label: t('gender.male') },
                { value: 'female', label: t('gender.female') },
                { value: 'unspecified', label: t('gender.unspecified') },
              ]}
            />
          </>
        ) : null}

        {step === 'location' ? (
          <>
            <FormField control={control} name="nationality" label={t('onboarding.nationality')} />
            <FormField control={control} name="country" label={t('onboarding.country')} />
            <FormField control={control} name="city" label={t('onboarding.city')} />
          </>
        ) : null}

        {step === 'academic' ? (
          <>
            <FormField control={control} name="highSchool" label={t('onboarding.highSchool')} placeholder="Cairo English School" />
            <View style={styles.row}>
              <FormField control={control} name="graduationYear" label={t('onboarding.graduationYear')} keyboardType="number-pad" maxLength={4} style={styles.flex} />
              <FormField control={control} name="gpa" label={t('onboarding.gpa')} keyboardType="decimal-pad" style={styles.flex} />
              <FormField control={control} name="gpaScale" label={t('onboarding.gpaScale')} keyboardType="number-pad" style={styles.flex} />
            </View>
            <FormField control={control} name="diplomaType" label={t('onboarding.diplomaType')} placeholder="Secondary school diploma" />
          </>
        ) : null}

        {step === 'study' ? (
          <>
            <View style={styles.block}>
              <AppText variant="label" tone="muted">
                {t('onboarding.destination')}
              </AppText>
              <View style={styles.chips}>
                {(['turkiye', 'northern-cyprus'] as Destination[]).map((value) => (
                  <Chip
                    key={value}
                    label={t(`universities.destinations.${value}`)}
                    selected={destinations.includes(value)}
                    onPress={() => toggleDestination(value)}
                  />
                ))}
              </View>
            </View>
            <FormSelectField
              control={control}
              name="degreeLevel"
              label={t('onboarding.degreeLevel')}
              options={(['foundation', 'associate', 'bachelor', 'master', 'phd'] as DegreeLevel[]).map((value) => ({
                value,
                label: t(`degree.${value}`),
              }))}
            />
            <FormSelectField
              control={control}
              name="studyLanguage"
              label={t('onboarding.studyLanguage')}
              options={(['english', 'turkish', 'arabic'] as StudyLanguage[]).map((value) => ({
                value,
                label: t(`studyLanguage.${value}`),
              }))}
            />
            <FormField control={control} name="budget" label={t('onboarding.budget')} keyboardType="number-pad" placeholder="6000" />
            <View style={styles.block}>
              <AppText variant="label" tone="muted">
                {t('onboarding.fields')}
              </AppText>
              <View style={styles.chips}>
                {fieldOptions.map((value) => (
                  <Chip key={value} label={value} selected={fields.includes(value)} onPress={() => toggleField(value)} />
                ))}
              </View>
            </View>
          </>
        ) : null}

        {step === 'consent' ? (
          <>
            <Controller
              control={control}
              name="consentTerms"
              render={({ field }) => <SwitchRow title={t('onboarding.consentTerms')} value={field.value} onValueChange={field.onChange} />}
            />
            <Controller
              control={control}
              name="consentPrivacy"
              render={({ field }) => <SwitchRow title={t('onboarding.consentPrivacy')} value={field.value} onValueChange={field.onChange} />}
            />
            <Controller
              control={control}
              name="consentSharing"
              render={({ field }) => <SwitchRow title={t('onboarding.consentSharing')} value={field.value} onValueChange={field.onChange} />}
            />
            <Controller
              control={control}
              name="consentMarketing"
              render={({ field }) => <SwitchRow title={t('onboarding.consentMarketing')} value={field.value} onValueChange={field.onChange} />}
            />
            <View style={styles.note}>
              <Reicon name="lock-closed-outline" size={16} color={palette.textFaint} />
              <AppText variant="caption" tone="faint" style={styles.flex}>
                {t('help.demoNote')}
              </AppText>
            </View>
          </>
        ) : null}
      </KeyboardAwareScrollView>

      <StickyFooter>
        <View style={styles.footerRow}>
          <Button label={t('common.back')} variant="secondary" onPress={back} style={styles.footerButton} />
          <Button
            label={stepIndex === steps.length - 1 ? t('onboarding.finish') : t('common.next')}
            onPress={() => {
              void next();
            }}
            loading={updateProfile.isPending}
            style={styles.footerButton}
          />
        </View>
      </StickyFooter>
    </View>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ink },
  top: { paddingHorizontal: spacing['3xl'], paddingBottom: spacing['2xl'], gap: spacing.md },
  stepRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  stepTouch: { flex: 1, height: 24, justifyContent: 'center' },
  stepBar: { height: 3, borderRadius: 2 },
  body: { paddingHorizontal: spacing['3xl'], paddingTop: spacing.md, gap: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  flex: { flex: 1 },
  block: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, backgroundColor: palette.surfaceSunken },
  footerRow: { flexDirection: 'row', gap: spacing.lg },
  footerButton: { flex: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
