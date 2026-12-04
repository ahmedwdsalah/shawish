import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack, useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useState } from 'react';
import { AppSheet } from '@/components/ui/sheet';
import { SwitchRow } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar, Divider, ListRow, ProgressBar } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useCurrentStaff, useCurrentStudent, useCurrentUser, useSession, type NotificationPrefs } from '@/data/store';
import { signOutUser } from '@/data/session';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

const prefKeys: (keyof NotificationPrefs)[] = ['application', 'document', 'message', 'task', 'appointment'];

export default function SettingsScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const user = useCurrentUser();
  const student = useCurrentStudent();
  const staff = useCurrentStaff();
  const session = useSession((state) => state.session);
  const prefs = useSession((state) => state.prefs);
  const setPref = useSession((state) => state.setPref);
  const setAppearance = useSession((state) => state.setAppearance);

  const [languageOpen, setLanguageOpen] = useState(false);
  const language = locale === 'ar' ? 'العربية' : 'English';

  const signOut = () =>
    Alert.alert(t('auth.signOut'), t('settings.signOutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('auth.signOut'),
        style: 'destructive',
        onPress: () => {
          signOutUser();
          router.replace('/welcome');
        },
      },
    ]);

  return (
    <>
      <Stack.Screen options={{ title: t('settings.title') }} />
      <ScrollScreen>
        {student ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('settings.editProfile')} onPress={() => router.push({ pathname: '/onboarding', params: { from: 'settings' } })} style={styles.studentIdentity}>
            <Avatar firstName={user?.firstName} lastName={user?.lastName} size={64} />
            <View style={styles.studentIdentityText}>
              <AppText variant="title" numberOfLines={1}>{user ? `${user.firstName} ${user.lastName}` : t('common.unknown')}</AppText>
              <AppText variant="caption" tone="muted" numberOfLines={1}>{user?.email}</AppText>
              <AppText variant="label" tone="brand">{t('settings.editProfile')}</AppText>
            </View>
            <Reicon name="chevron-forward" size={18} color={palette.textMuted} />
          </Pressable>
        ) : <View style={styles.identity}>
          <View style={styles.portrait}>
            <Avatar firstName={user?.firstName} lastName={user?.lastName} size={86} />
          </View>
          <AppText variant="display" align="center">
            {user ? `${user.firstName} ${user.lastName}` : t('common.unknown')}
          </AppText>
          {user?.email && <AppText align="center" tone="muted">{user.email}</AppText>}
          <View style={styles.role}>
            <AppText variant="label">{t(`roles.${session?.role ?? 'student'}`)}</AppText>
          </View>
        </View>}

        <View style={styles.rule} />
        <View style={styles.section}>
          <AppText variant="label" tone="muted">{t('settings.profile')}</AppText>
          <View style={styles.group}>
            {!student && staff ? (
              <>
                <ListRow title={t('settings.editProfile')} subtitle={student ? undefined : staff?.title}
                  leading={<Reicon name="person-outline" size={20} color={palette.text} />}
                  onPress={() => student ? router.push({ pathname: '/onboarding', params: { from: 'settings' } }) : staff && router.push(`/team/${staff.id}`)} />
                <Divider />
              </>
            ) : null}
            {student && (
              <>
                <View style={styles.completion}>
                  <View style={styles.completionLabel}>
                    <AppText variant="bodyMedium">{t('home.completeness')}</AppText>
                    <AppText variant="label" tone="muted">{student.completion}%</AppText>
                  </View>
                  <ProgressBar value={student.completion} track={palette.border} height={3} />
                </View>
                <Divider />
              </>
            )}
            <ListRow title={t('settings.language')}
              accessibilityLabel={`${t('settings.language')}, ${language}`}
              leading={<Reicon name="swap-horizontal" size={20} color={palette.text} />}
              trailing={<AppText tone="muted">{language}</AppText>}
              onPress={() => setLanguageOpen(true)} />
            <Divider />
            <SwitchRow title={t('settings.lightMode')} value={themeMode === 'light'} onValueChange={(enabled) => setAppearance(enabled ? 'light' : 'dark')} />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" tone="muted">{t('settings.notificationsPrefs')}</AppText>
          <View style={styles.group}>
            {prefKeys.map((key) => (
              <View key={key}>
                <SwitchRow title={t(`notifPref.${key}`)} value={prefs[key]} onValueChange={(value) => setPref(key, value)} />
                <Divider />
              </View>
            ))}
            <ListRow title={t('nav.notifications')}
              leading={<Reicon name="notifications-outline" size={20} color={palette.text} />}
              onPress={() => router.push('/notifications')} />
          </View>
        </View>

        <View style={styles.group}>
          <ListRow title={t('nav.help')}
            leading={<Reicon name="help-buoy-outline" size={20} color={palette.text} />}
            onPress={() => router.push('/help')} />
          <Divider />
          <ListRow title={t('auth.signOut')} destructive showChevron={false}
            leading={<Reicon name="log-out-outline" size={20} color={palette.red} />}
            onPress={signOut} />
        </View>
      </ScrollScreen>
      <AppSheet visible={languageOpen} title={t('settings.language')} onClose={() => setLanguageOpen(false)}>
        {(['en', 'ar'] as const).map((code) => {
          const label = code === 'ar' ? 'العربية' : 'English';
          return (
            <ListRow key={code} title={label} showChevron={false}
              accessibilityLabel={locale === code ? `${label}, ✓` : label}
              trailing={locale === code && <Reicon name="checkmark" size={20} color={palette.brand} />}
              onPress={() => { setLanguageOpen(false); setLocale(code); }} />
          );
        })}
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  identity: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  studentIdentity: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, paddingVertical: spacing['3xl'] },
  studentIdentityText: { flex: 1, gap: spacing.xs },
  portrait: { padding: 3, borderRadius: radius.pill, borderWidth: 1, borderColor: palette.border, marginBottom: spacing.md },
  role: { borderRadius: radius.pill, backgroundColor: palette.surfaceRaised, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, marginTop: spacing.xs },
  rule: { width: '62%', height: StyleSheet.hairlineWidth, backgroundColor: palette.border, alignSelf: 'center' },
  section: { gap: spacing.md },
  group: { backgroundColor: palette.surface, borderRadius: radius.xl, paddingHorizontal: spacing.xl, overflow: 'hidden' },
  completion: { paddingVertical: spacing.lg, gap: spacing.md },
  completionLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
