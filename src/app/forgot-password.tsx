import { useTheme } from '@/theme/use-theme';
import { Reicon } from '@/components/ui/icon';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { Card } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { palette, spacing } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t('validation.email'));
      return;
    }
    setError(null);
    setSent(true);
  };

  if (sent) {
    return (
      <AuthShell
        title={t('auth.resetSent')}
        subtitle={t('auth.resetSentBody')}
        footer={<Button label={t('auth.back')} variant="secondary" fullWidth onPress={() => router.replace('/sign-in')} />}
      >
        <Card style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Reicon name="mail-unread-outline" size={20} color={palette.brand} />
            <AppText variant="bodyMedium">{email}</AppText>
          </View>
          <AppText variant="caption" tone="muted">
            {t('auth.demoNote')}
          </AppText>
        </Card>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('auth.resetTitle')} subtitle={t('auth.resetBody')}>
      <Field
        label={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        icon="mail-outline"
        error={error ?? undefined}
        onSubmitEditing={submit}
        returnKeyType="send"
      />
      <Button label={t('auth.resetTitle')} onPress={submit} fullWidth />
      <Button label={t('auth.back')} variant="ghost" onPress={() => router.back()} fullWidth />
    </AuthShell>
  );
}
