import { useTheme } from '@/theme/use-theme';
import { Redirect, Tabs, usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { TabBar, type TabItem } from '@/components/navigation/tab-bar';
import { useSession } from '@/data/store';
import { useLocale } from '@/i18n/use-locale';
import { palette } from '@/theme/tokens';

export default function AdminLayout() {
  const { palette } = useTheme();
  const session = useSession((state) => state.session);
  const { t } = useTranslation();
  const router = useRouter();
  const { direction } = useLocale();
  const segment = usePathname().split('/')[2] ?? 'index';

  if (!session) return <Redirect href="/welcome" />;
  if (session.role !== 'admin') return <Redirect href="/" />;

  const tabs: TabItem[] = [
    { name: 'index', label: t('admin.title'), icon: 'speedometer', iconOn: 'speedometer-outline' },
    { name: 'pipeline', label: t('nav.pipeline'), icon: 'funnel', iconOn: 'funnel-outline' },
    { name: 'people', label: t('nav.people'), icon: 'people', iconOn: 'people-outline' },
    { name: 'reports', label: t('nav.reports'), icon: 'stats-chart', iconOn: 'stats-chart-outline' },
    { name: 'manage', label: t('nav.manage'), icon: 'options', iconOn: 'options-outline' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: palette.ink }}>
      <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.ink, direction } }}>
        {tabs.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.label }} />
        ))}
      </Tabs>
      <View style={{ position: 'absolute', right: 0, bottom: 0, left: 0, zIndex: 10 }}>
        <TabBar
          tabs={tabs}
          current={segment}
          onSelect={(name) => router.navigate((name === 'index' ? '/admin' : `/admin/${name}`) as Parameters<typeof router.navigate>[0])}
        />
      </View>
    </View>
  );
}
