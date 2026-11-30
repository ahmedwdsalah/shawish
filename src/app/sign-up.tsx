import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { FormField, SwitchRow } from '@/components/ui/form';
import { AppText } from '@/components/ui/text';
import { signUpStudent } from '@/data/session';
import { spacing } from '@/theme/tokens';

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export default function SignUpScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [step, setStep] = useState<'details' | 'security'>('details');

  const schema = useMemo(
    () =>
      z
        .object({
          firstName: z.string().min(2, t('validation.min')),
          lastName: z.string().min(2, t('validation.min')),
          email: z.string().min(1, t('validation.required')).email(t('validation.email')),
          phone: z.string().min(7, t('validation.phone')),
          password: z.string().min(8, t('auth.shortPassword')),
          confirmPassword: z.string().min(8, t('auth.shortPassword')),
        })
        .refine((values) => values.password === values.confirmPassword, {
          path: ['confirmPassword'],
          message: t('auth.passwordMismatch'),
        }),
    [t],
  );

  const { control, handleSubmit, trigger, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit((values) => {
    if (!terms || !privacy) {
      setConsentError(t('validation.required'));
      return;
    }
    setConsentError(null);
    signUpStudent(values);
    router.replace('/onboarding');
  });

  return (
    <AuthShell
      key={step}
      title={t('auth.signUp')}
      subtitle={t('auth.signUpHint')}
      onBack={step === 'security' ? () => setStep('details') : undefined}
      footer={
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.sm }}>
          <AppText variant="caption" tone="muted">
            {t('auth.haveAccount')}
          </AppText>
          <AppText variant="caption" tone="brand" onPress={() => router.replace('/sign-in')}>
            {t('auth.signIn')}
          </AppText>
        </View>
      }
    >
      {step === 'details' ? <>
      <View style={{ flexDirection: 'row', gap: spacing.lg }}>
        <FormField control={control} name="firstName" label={t('onboarding.firstName')} style={{ flex: 1 }} />
        <FormField control={control} name="lastName" label={t('onboarding.lastName')} style={{ flex: 1 }} />
      </View>
      <FormField control={control} name="email" label={t('auth.email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <FormField control={control} name="phone" label={t('auth.phone')} keyboardType="phone-pad" autoComplete="tel" />
      <Button label={t('common.next')} style={{ height: 52 }} onPress={() => { void trigger(['firstName', 'lastName', 'email', 'phone']).then((valid) => { if (valid) setStep('security'); }); }} fullWidth />
      </> : <>
      <FormField control={control} name="password" label={t('auth.password')} secure autoCapitalize="none" autoComplete="new-password" />
      <FormField control={control} name="confirmPassword" label={t('auth.confirmPassword')} secure autoCapitalize="none" autoComplete="new-password" />

      <View>
        <SwitchRow title={t('auth.terms')} value={terms} onValueChange={setTerms} />
        <SwitchRow title={t('auth.privacy')} value={privacy} onValueChange={setPrivacy} />
        {consentError ? (
          <AppText variant="caption" tone="danger">
            {consentError}
          </AppText>
        ) : null}
      </View>

      <Button label={t('auth.signUp')} style={{ height: 52 }} onPress={() => { void onSubmit(); }} loading={formState.isSubmitting} fullWidth />
      </>}
    </AuthShell>
  );
}
