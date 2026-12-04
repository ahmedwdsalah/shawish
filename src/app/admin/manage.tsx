import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { useRouter, type Href } from 'expo-router';
import { ScrollScreen, TabScreen } from '@/components/ui/screen';
import { Card, ListRow } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import { palette, radius, spacing } from '@/theme/tokens';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { PermissionKey } from '@/domain/types';

export default function AdminManageScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const can = usePermissions();
  const { data } = useConfig();

  const icon = (name: keyof typeof Reicon.glyphMap) => (
    <View style={styles.iconWrap}>
      <Reicon name={name} size={17} color={palette.brand} />
    </View>
  );

  const entries: {
    key: string;
    title: string;
    description: string;
    icon: keyof typeof Reicon.glyphMap;
    href: string;
    meta?: string;
    permission?: PermissionKey;
  }[] = [
    {
      key: 'universities',
      title: t('admin.universities'),
      description: t('admin.universitiesHint'),
      icon: 'school-outline',
      href: '/config/universities',
      meta: `${data?.universities.length ?? 0}`,
      permission: 'catalog.manage',
    },
    {
      key: 'programs',
      title: t('admin.programs'),
      description: t('admin.programsHint'),
      icon: 'albums-outline',
      href: '/config/programs',
      meta: `${data?.programs.length ?? 0}`,
      permission: 'catalog.manage',
    },
    {
      key: 'requirements',
      title: t('admin.requirements'),
      description: t('admin.requirementsHint'),
      icon: 'list-outline',
      href: '/config/requirements',
      meta: `${data?.requirements.filter((requirement) => requirement.active).length ?? 0}`,
      permission: 'workflow.manage',
    },
    {
      key: 'statuses',
      title: t('admin.statuses'),
      description: t('admin.statusesHint'),
      icon: 'git-branch-outline',
      href: '/config/statuses',
      meta: `${data?.statuses.length ?? 0}`,
      permission: 'workflow.manage',
    },
    {
      key: 'roles',
      title: t('admin.roles'),
      description: t('admin.rolesHint'),
      icon: 'key-outline',
      href: '/config/roles',
      meta: `${data?.roles.length ?? 0}`,
      permission: 'staff.manage',
    },
    {
      key: 'agency',
      title: t('admin.agency'),
      description: t('admin.agencyHint'),
      icon: 'business-outline',
      href: '/config/agency',
      permission: 'agency.manage',
    },
    {
      key: 'audit',
      title: t('admin.audit'),
      description: t('admin.auditHint'),
      icon: 'pulse-outline',
      href: '/config/audit',
    },
    {
      key: 'settings',
      title: t('settings.title'),
      description: t('settings.languageHint'),
      icon: 'settings-outline',
      href: '/settings',
    },
  ];

  const allowed = entries.filter((entry) => !entry.permission || can(entry.permission));

  return (
    <TabScreen title={t('admin.manage')} subtitle={t('admin.manageHint')}>
      <ScrollScreen>
        <Card padded={false} style={styles.card}>
          {allowed.map((entry, index) => (
            <View key={entry.key}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <ListRow
                title={entry.title}
                subtitle={entry.description}
                leading={icon(entry.icon)}
                trailing={entry.meta ? <AppText variant="caption" tone="faint">{entry.meta}</AppText> : undefined}
                onPress={() => router.push(entry.href as Href)}
              />
            </View>
          ))}
        </Card>

        {!can('catalog.manage') ? (
          <AppText variant="caption" tone="faint">
            {t('app.forbidden')}
          </AppText>
        ) : null}
      </ScrollScreen>
    </TabScreen>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  card: { paddingHorizontal: spacing.xl },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.border, marginStart: 46 },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: palette.brandWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
