import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { AppText } from '@/components/ui/text';
import { signInWithEmail } from '@/data/session';
import { spacing } from '@/theme/tokens';

interface FormValues {
  email: string;
  password: string;
}

export default function SignInScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().min(1, t('validation.required')).email(t('validation.email')),
        password: z.string().min(8, t('auth.shortPassword')),
      }),
    [t],
  );

  const { control, handleSubmit, setError, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
    mode: 'onSubmit',
  });

  const onSubmit = handleSubmit((values) => {
    const result = signInWithEmail(values.email, values.password);
    if (!result.ok) {
      setError('root', { message: t('auth.invalidCredentials') });
      return;
    }
    router.replace('/');
  });

  return (
    <AuthShell
      title={t('auth.signIn')}
      footer={
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, flexWrap: 'wrap' }}>
            <AppText variant="caption" tone="muted">
              {t('auth.noAccount')}
            </AppText>
            <AppText variant="caption" tone="brand" onPress={() => router.push('/sign-up')}>
              {t('auth.signUp')}
            </AppText>
          </View>
        </View>
      }
    >
      <FormField control={control} name="email" label={t('auth.email')} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <FormField control={control} name="password" label={t('auth.password')} placeholder="••••••••" secure autoCapitalize="none" autoComplete="password" />

      {formState.errors.root?.message ? (
        <AppText variant="caption" tone="danger">
          {formState.errors.root.message}
        </AppText>
      ) : null}

      <Button label={t('auth.forgotPassword')} variant="ghost" size="sm" onPress={() => router.push('/forgot-password')} haptic="none" />

      <Button label={t('auth.signIn')} onPress={() => { onSubmit(); }} loading={formState.isSubmitting} fullWidth />

      <AppText variant="caption" tone="faint" align="center">
        {t('auth.demoBody')}
      </AppText>
    </AuthShell>
  );
}
