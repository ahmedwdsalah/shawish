import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { SwitchRow } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { Avatar, Card, Chip, Divider, ListRow, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useResetDemo } from '@/data/mutations';
import { useAgency, useStudentHome } from '@/data/queries';
import { signOutUser } from '@/data/session';
import { useCurrentStaff, useCurrentStudent, useCurrentUser, useSession, type NotificationPrefs } from '@/data/store';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

const prefKeys: (keyof NotificationPrefs)[] = ['application', 'document', 'message', 'task', 'appointment'];

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { locale, setLocale, direction } = useLocale();
  const toast = useToast();
  const user = useCurrentUser();
  const student = useCurrentStudent();
  const staff = useCurrentStaff();
  const session = useSession((state) => state.session);
  const prefs = useSession((state) => state.prefs);
  const setPref = useSession((state) => state.setPref);
  const { data: agency } = useAgency();
  const { data: home } = useStudentHome();
  const resetDemo = useResetDemo();
  const isStudent = session?.role === 'student';

  const contact = (url: string) => {
    void Linking.openURL(url).catch(() => toast.show(t('app.forbidden')));
  };

  return (
    <>
      <Stack.Screen options={{ title: t('settings.title') }} />
      <ScrollScreen>
        <Card style={styles.account}>
          <Avatar firstName={user?.firstName} lastName={user?.lastName} size={52} />
          <View style={styles.accountBody}>
            <AppText variant="heading" numberOfLines={1}>
              {user ? `${user.firstName} ${user.lastName}` : t('common.unknown')}
            </AppText>
            <AppText variant="caption" tone="muted" numberOfLines={1}>
              {user?.email}
            </AppText>
            <View style={styles.accountTags}>
              <StatusPill label={t(`roles.${session?.role ?? 'student'}`)} tone="brand" size="sm" />
              {session?.isDemo ? <StatusPill label={t('app.demoMode')} tone="neutral" size="sm" /> : null}
            </View>
          </View>
        </Card>

        {isStudent && student ? (
          <View>
            <SectionHeader title={t('settings.profile')} meta={`${student.completion}% · ${t('home.completeness')}`} />
            <Card padded={false} style={styles.card}>
              <ListRow title={t('settings.editProfile')} subtitle={t('onboarding.subtitle')} leading={<Ionicons name="person-outline" size={17} color={palette.textMuted} />} onPress={() => router.push('/onboarding')} />
              <Divider inset={spacing.xl} />
              <ListRow title={t('settings.academic')} subtitle={student.academic.highSchool || t('common.unknown')} leading={<Ionicons name="school-outline" size={17} color={palette.textMuted} />} onPress={() => router.push('/onboarding')} />
              <Divider inset={spacing.xl} />
              <ListRow title={t('settings.consents')} subtitle={`${t('onboarding.consentTerms')} · ${t('onboarding.consentPrivacy')}`} leading={<Ionicons name="shield-checkmark-outline" size={17} color={palette.textMuted} />} onPress={() => router.push('/onboarding')} />
            </Card>
          </View>
        ) : staff ? (
          <View>
            <SectionHeader title={t('settings.profile')} />
            <Card padded={false} style={styles.card}>
              <ListRow title={`${staff.firstName} ${staff.lastName}`} subtitle={staff.title} meta={`${staff.office} · ${staff.languages.join(', ')}`} leading={<Ionicons name="briefcase-outline" size={17} color={palette.textMuted} />} onPress={() => router.push(`/team/${staff.id}`)} />
            </Card>
          </View>
        ) : null}

        <View>
          <SectionHeader title={t('settings.language')} meta={t('settings.languageHint')} />
          <Card style={styles.languageCard}>
            <View style={styles.chips}>
              <Chip label={t('settings.english')} selected={locale === 'en'} onPress={() => setLocale('en')} />
              <Chip label={t('settings.arabic')} selected={locale === 'ar'} onPress={() => setLocale('ar')} />
            </View>
            <AppText variant="caption" tone="faint">
              {t('settings.direction')}: {direction.toUpperCase()}
            </AppText>
          </Card>
        </View>

        <View>
          <SectionHeader title={t('settings.notificationsPrefs')} meta={t('settings.pushHint')} />
          <Card style={styles.prefs}>
            {prefKeys.map((key) => (
              <SwitchRow
                key={key}
                title={t(`notifPref.${key}`)}
                subtitle={t(`notifPref.${key}Hint`)}
                value={prefs[key]}
                onValueChange={(value) => setPref(key, value)}
              />
            ))}
          </Card>
        </View>

        <View>
          <SectionHeader title={t('settings.contactAgency')} />
          <Card padded={false} style={styles.card}>
            <ListRow title={agency?.phone ?? ''} subtitle={t('settings.callAgency')} leading={<Ionicons name="call-outline" size={17} color={palette.textMuted} />} onPress={() => contact(`tel:${(agency?.phone ?? '').replace(/\s/g, '')}`)} />
            <Divider inset={spacing.xl} />
            <ListRow title={agency?.email ?? ''} subtitle={t('settings.emailAgency')} leading={<Ionicons name="mail-outline" size={17} color={palette.textMuted} />} onPress={() => contact(`mailto:${agency?.email ?? ''}`)} />
            <Divider inset={spacing.xl} />
            <ListRow title={agency?.whatsapp ?? ''} subtitle={t('settings.whatsappAgency')} leading={<Ionicons name="logo-whatsapp" size={17} color={palette.textMuted} />} onPress={() => contact(`https://wa.me/${(agency?.whatsapp ?? '').replace(/[^0-9]/g, '')}`)} />
            <Divider inset={spacing.xl} />
            <ListRow title={t('help.offices')} subtitle={agency?.offices.map((office) => office.city).join(' · ')} leading={<Ionicons name="business-outline" size={17} color={palette.textMuted} />} onPress={() => router.push('/help')} />
          </Card>
        </View>

        <View>
          <SectionHeader title={t('settings.about')} />
          <Card style={styles.aboutCard}>
            <View style={styles.aboutRow}>
              <AppText variant="caption" tone="muted">
                {t('settings.version')}
              </AppText>
              <AppText variant="caption">1.0.0</AppText>
            </View>
            <Divider />
            <View style={styles.aboutRow}>
              <AppText variant="caption" tone="muted">
                {t('roles.student')} · {t('roles.staff')} · {t('roles.admin')}
              </AppText>
              <AppText variant="caption" tone="faint">
                {home?.student.id ?? session?.role ?? ''}
              </AppText>
            </View>
            <AppText variant="caption" tone="faint">
              {t('help.demoNote')}
            </AppText>
          </Card>
        </View>

        <View style={styles.danger}>
          <Button
            label={t('settings.resetDemo')}
            variant="secondary"
            icon="refresh"
            onPress={() =>
              Alert.alert(t('settings.resetDemo'), t('settings.resetDemoBody'), [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.confirm'),
                  style: 'destructive',
                  onPress: () =>
                    resetDemo.mutate(undefined, {
                      onSuccess: () => {
                        toast.show(t('settings.resetDone'));
                        router.replace('/');
                      },
                    }),
                },
              ])
            }
            loading={resetDemo.isPending}
            fullWidth
          />
          <Button
            label={t('auth.signOut')}
            variant="danger"
            icon="log-out-outline"
            onPress={() =>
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
              ])
            }
            fullWidth
          />
          <AppText variant="caption" tone="faint" align="center">
            {t('settings.securityHint')}
          </AppText>
        </View>
      </ScrollScreen>
    </>
  );
}

const styles = StyleSheet.create({
  account: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  accountBody: { flex: 1, gap: spacing.sm },
  accountTags: { flexDirection: 'row', gap: spacing.sm },
  card: { paddingHorizontal: spacing.xl },
  languageCard: { gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.md },
  prefs: { gap: spacing.xs },
  aboutCard: { gap: spacing.md },
  aboutRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  danger: { gap: spacing.md },
});
