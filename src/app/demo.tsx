import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar, Card } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { signInWithDemo } from '@/data/session';
import { useDb } from '@/data/store';
import { demoAccounts } from '@/data/seed';
import type { Role } from '@/domain/types';
import { palette, spacing } from '@/theme/tokens';

const roleIcon: Record<Role, keyof typeof Ionicons.glyphMap> = {
  student: 'school-outline',
  staff: 'briefcase-outline',
  admin: 'settings-outline',
};

export default function DemoScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const users = useDb((state) => state.db.users);

  const choose = (userId: string) => {
    const session = signInWithDemo(userId);
    if (session) router.replace('/');
  };

  return (
    <ScrollScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText variant="title">{t('auth.demoTitle')}</AppText>
        <AppText variant="body" tone="muted">
          {t('auth.demoBody')}
        </AppText>
      </View>

      <View style={styles.list}>
        {demoAccounts.map((account) => {
          const user = users.find((entry) => entry.id === account.userId);
          if (!user) return null;
          return (
            <Pressable
              key={account.userId}
              accessibilityRole="button"
              accessibilityLabel={t('auth.continueAs', { role: t(`roles.${account.role}`) })}
              onPress={() => choose(account.userId)}
              style={({ pressed }) => (pressed ? { opacity: 0.75 } : undefined)}
            >
              <Card style={styles.card}>
                <Avatar firstName={user.firstName} lastName={user.lastName} size={44} />
                <View style={styles.body}>
                  <AppText variant="bodyMedium">{t(`roles.${account.role}`)}</AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    {user.firstName} {user.lastName} · {account.detail.split('·')[1]?.trim()}
                  </AppText>
                  <AppText variant="caption" tone="faint" numberOfLines={2}>
                    {t(`roles.${account.role}Hint`)}
                  </AppText>
                </View>
                <Ionicons name={roleIcon[account.role]} size={18} color={palette.textMuted} />
              </Card>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={16} color={palette.textFaint} />
        <AppText variant="caption" tone="faint" style={styles.noteText}>
          {t('auth.demoNote')}
        </AppText>
      </View>

      <Button label={t('common.back')} variant="secondary" fullWidth onPress={() => router.back()} />
    </ScrollScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing['2xl'], gap: spacing['3xl'] },
  heading: { gap: spacing.md },
  list: { gap: spacing.lg },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  body: { flex: 1, gap: 1 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  noteText: { flex: 1 },
});
