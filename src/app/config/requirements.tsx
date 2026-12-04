import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { SwitchRow } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { Card, Divider, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useUpdateRequirement } from '@/data/mutations';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import { palette, spacing } from '@/theme/tokens';

export default function RequirementsConfigScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const update = useUpdateRequirement();

  if (!can('workflow.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.requirements') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: t('admin.requirements') }} />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      ) : (
        <ScrollScreen>
          <SectionHeader title={t('admin.requirements')} meta={t('admin.requirementsHint')} />
          <Card padded={false}>
            {(data?.requirements ?? []).map((requirement, index) => (
              <View key={requirement.id}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <View style={styles.row}>
                  <View style={styles.rowHeader}>
                    <AppText variant="bodyMedium" numberOfLines={2}>
                      {t(requirement.labelKey)}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={2}>
                      {requirement.appliesTo.map((level) => t(`degree.${level}`)).join(' · ')}
                    </AppText>
                  </View>
                  <SwitchRow
                    title={t('admin.statusActive')}
                    value={requirement.active}
                    onValueChange={(value) => update.mutate({ id: requirement.id, patch: { active: value } })}
                  />
                  <SwitchRow
                    title={t('common.required')}
                    value={requirement.required}
                    onValueChange={(value) => update.mutate({ id: requirement.id, patch: { required: value } })}
                  />
                </View>
              </View>
            ))}
          </Card>
          <AppText variant="caption" tone="faint">
            {t('universities.requirementsNote')}
          </AppText>
        </ScrollScreen>
      )}
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  row: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, gap: spacing.sm },
  rowHeader: { gap: 2 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
