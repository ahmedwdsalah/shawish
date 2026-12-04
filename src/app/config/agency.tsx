import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { Field, SelectField } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { Card, Chip, Divider, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useUpdateAgency } from '@/data/mutations';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import type { LocaleCode } from '@/domain/types';
import { palette, spacing } from '@/theme/tokens';

export default function AgencyConfigScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const toast = useToast();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const update = useUpdateAgency();
  const synced = useRef(false);

  const [displayName, setDisplayName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [website, setWebsite] = useState('');
  const [hours, setHours] = useState('');
  const [founded, setFounded] = useState('');
  const [intake, setIntake] = useState('');
  const [languages, setLanguages] = useState<LocaleCode[]>(['en', 'ar']);

  useEffect(() => {
    if (!data || synced.current) return;
    synced.current = true;
    const agency = data.agency;
    setDisplayName(agency.displayName);
    setLegalName(agency.legalName);
    setEmail(agency.email);
    setPhone(agency.phone);
    setWhatsapp(agency.whatsapp);
    setWebsite(agency.website);
    setHours(agency.workingHours);
    setFounded(String(agency.foundedYear));
    setIntake(agency.defaultIntake);
    setLanguages(agency.languages);
  }, [data]);

  if (!can('agency.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.agency') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  if (isLoading || !data) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.agency') }} />
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      </>
    );
  }

  const save = () => {
    update.mutate(
      {
        displayName,
        legalName,
        email,
        phone,
        whatsapp,
        website,
        workingHours: hours,
        foundedYear: Number(founded) || data.agency.foundedYear,
        defaultIntake: intake,
        languages,
      },
      { onSuccess: () => toast.show(t('admin.saveSuccess')) },
    );
  };

  const toggleLanguage = (code: LocaleCode) => {
    setLanguages(languages.includes(code) ? languages.filter((entry) => entry !== code) : [...languages, code]);
  };

  return (
    <>
      <Stack.Screen options={{ title: t('admin.agency') }} />
      <ScrollScreen>
        <SectionHeader title={t('admin.agency')} meta={t('admin.agencyHint')} />
        <Card style={styles.form}>
          <Field label={t('admin.agencyName')} value={displayName} onChangeText={setDisplayName} />
          <Field label={t('admin.legalName')} value={legalName} onChangeText={setLegalName} />
          <Field label={t('admin.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Field label={t('admin.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Field label={t('admin.whatsapp')} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
          <Field label={t('admin.website')} value={website} onChangeText={setWebsite} autoCapitalize="none" />
          <Field label={t('admin.hours')} value={hours} onChangeText={setHours} />
          <Field label={t('admin.founded')} value={founded} onChangeText={setFounded} keyboardType="number-pad" maxLength={4} />
          <SelectField
            label={t('admin.defaultIntake')}
            value={intake}
            options={['Spring 2027', 'Fall 2027'].map((value) => ({ value, label: value }))}
            onSelect={setIntake}
          />
          <View style={{ gap: spacing.md }}>
            <AppText variant="label" tone="muted">
              {t('admin.languagesSupported')}
            </AppText>
            <View style={styles.chips}>
              <Chip label="English" selected={languages.includes('en')} onPress={() => toggleLanguage('en')} />
              <Chip label="العربية" selected={languages.includes('ar')} onPress={() => toggleLanguage('ar')} />
            </View>
          </View>
          <Button label={t('common.saveChanges')} onPress={save} loading={update.isPending} fullWidth />
        </Card>

        <Card style={styles.offices}>
          <SectionHeader title={t('admin.offices')} />
          {data.agency.offices.map((office, index) => (
            <View key={office.id}>
              {index > 0 ? <Divider /> : null}
              <View style={styles.officeRow}>
                <Reicon name="location-outline" size={16} color={palette.textFaint} />
                <View style={styles.officeBody}>
                  <AppText variant="bodyMedium">{office.name}</AppText>
                  <AppText variant="caption" tone="faint">
                    {office.city}, {office.country}
                  </AppText>
                </View>
              </View>
            </View>
          ))}
        </Card>
      </ScrollScreen>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  form: { gap: spacing.lg },
  chips: { flexDirection: 'row', gap: spacing.md },
  offices: { gap: spacing.md },
  officeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
  officeBody: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
