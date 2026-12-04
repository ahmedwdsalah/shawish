import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { UniversityLogo } from '@/components/domain/cards';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Card, Divider, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useAddUniversity } from '@/data/mutations';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import { formatNumber } from '@/lib/format';
import { palette, spacing } from '@/theme/tokens';

export default function UniversitiesConfigScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const addUniversity = useAddUniversity();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Türkiye');
  const [tuition, setTuition] = useState('');
  const [programs, setPrograms] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!can('catalog.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.universities') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  const submit = () => {
    if (name.trim().length < 3 || city.trim().length < 2) {
      setError(t('validation.required'));
      return;
    }
    setError(null);
    addUniversity.mutate(
      {
        name: name.trim(),
        city: city.trim(),
        country: country.trim() || 'Türkiye',
        tuitionFromUsd: Number(tuition) || 0,
        programCount: Number(programs) || 0,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setName('');
          setCity('');
          setTuition('');
          setPrograms('');
          toast.show(t('admin.addSuccess'));
        },
      },
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: data ? `${t('admin.universities')} · ${data.universities.length}` : t('admin.universities'),
          headerRight: () => <IconButton icon="add" accessibilityLabel={t('admin.addUniversity')} onPress={() => setOpen(true)} />,
        }}
      />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : (
        <ScrollScreen>
          <Card padded={false}>
            {(data?.universities ?? []).map((university, index) => (
              <View key={university.id}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(`/university/${university.id}`)}
                  style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
                >
                  <UniversityLogo logo={university.logo} size={38} />
                  <View style={styles.rowBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {university.name}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={1}>
                      {university.city} · {t('universities.tuitionFrom', { amount: formatNumber(university.tuitionFromUsd) })}
                    </AppText>
                  </View>
                  <View style={styles.rowTrailing}>
                    <AppText variant="caption" tone="faint">
                      {university.programCount}
                    </AppText>
                    <StatusPill label={university.published ? t('admin.published') : t('admin.draft')} tone={university.published ? 'success' : 'neutral'} size="sm" dot={false} />
                  </View>
                </Pressable>
              </View>
            ))}
          </Card>
        </ScrollScreen>
      )}

      <AppSheet visible={open} onClose={() => setOpen(false)} title={t('admin.addUniversity')}>
        <Field label={t('admin.universityName')} value={name} onChangeText={setName} placeholder="Istanbul ... University" />
        <Field label={t('admin.city')} value={city} onChangeText={setCity} placeholder="Istanbul" />
        <Field label={t('admin.country')} value={country} onChangeText={setCountry} placeholder="Türkiye" />
        <Field label={t('admin.tuitionFrom')} value={tuition} onChangeText={setTuition} keyboardType="number-pad" placeholder="3500" />
        <Field label={t('admin.programCount')} value={programs} onChangeText={setPrograms} keyboardType="number-pad" placeholder="120" />
        {error ? (
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        ) : null}
        <Button label={t('common.save')} onPress={submit} loading={addUniversity.isPending} fullWidth />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setOpen(false)} fullWidth haptic="none" />
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  rowBody: { flex: 1, gap: 1 },
  rowTrailing: { alignItems: 'flex-end', gap: 4 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
