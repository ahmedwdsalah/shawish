import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { SwitchRow } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { Card, Divider, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useUpdateRolePermissions } from '@/data/mutations';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import type { PermissionKey } from '@/domain/types';
import { palette, spacing } from '@/theme/tokens';

const allPermissions: PermissionKey[] = [
  'students.view_all',
  'students.assign',
  'applications.review',
  'documents.verify',
  'applications.update_status',
  'tasks.manage',
  'reports.view',
  'catalog.manage',
  'workflow.manage',
  'staff.manage',
  'agency.manage',
];

export default function RolesConfigScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const update = useUpdateRolePermissions();

  if (!can('staff.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.roles') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  const toggle = (role: 'admin' | 'staff', current: PermissionKey[], permission: PermissionKey, value: boolean) => {
    const next = value ? [...current, permission] : current.filter((entry) => entry !== permission);
    update.mutate({ role, permissions: next });
  };

  return (
    <>
      <Stack.Screen options={{ title: t('admin.roles') }} />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={5} />
        </View>
      ) : (
        <ScrollScreen>
          <SectionHeader title={t('admin.roles')} meta={t('admin.rolesHint')} />
          {(data?.roles ?? []).map((role) => (
            <Card key={role.key} style={styles.roleCard}>
              <View style={styles.roleHeader}>
                <View style={styles.roleIcon}>
                  <Reicon name={role.key === 'admin' ? 'shield-checkmark-outline' : 'person-outline'} size={17} color={palette.brand} />
                </View>
                <View style={styles.roleBody}>
                  <AppText variant="bodyMedium">{t(`roles.${role.key}`)}</AppText>
                  <AppText variant="caption" tone="faint">
                    {role.permissions.length} / {allPermissions.length}
                  </AppText>
                </View>
                <StatusPill
                  label={role.key === 'admin' ? t('admin.permissionAll') : t('admin.permissionCustom')}
                  tone={role.key === 'admin' ? 'brand' : 'neutral'}
                  size="sm"
                />
              </View>
              <Divider />
              {role.key === 'admin' ? (
                <AppText variant="caption" tone="faint">
                  {t('admin.noPermissionHint')}
                </AppText>
              ) : (
                allPermissions.map((permission) => (
                  <SwitchRow
                    key={permission}
                    title={t(`permissions.${permission}`)}
                    value={role.permissions.includes(permission)}
                    onValueChange={(value) => toggle(role.key, role.permissions, permission, value)}
                  />
                ))
              )}
            </Card>
          ))}
        </ScrollScreen>
      )}
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  roleCard: { gap: spacing.md },
  roleHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  roleIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: palette.brandWash, alignItems: 'center', justifyContent: 'center' },
  roleBody: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
