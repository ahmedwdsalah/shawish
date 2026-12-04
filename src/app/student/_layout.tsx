import { useTheme } from '@/theme/use-theme';
import { Redirect, Tabs, usePathname, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { TabBar, type TabItem } from '@/components/navigation/tab-bar';
import { useSession } from '@/data/store';
import { useLocale } from '@/i18n/use-locale';
import { palette } from '@/theme/tokens';

export default function StudentLayout() {
  const { palette } = useTheme();
  const session = useSession((state) => state.session);
  const { t } = useTranslation();
  const router = useRouter();
  const { direction } = useLocale();
  const segment = usePathname().split('/')[2] ?? 'index';

  if (!session) return <Redirect href="/welcome" />;
  if (session.role !== 'student') return <Redirect href="/" />;

  const tabs: TabItem[] = [
    { name: 'index', label: t('nav.home'), icon: 'home', iconOn: 'home-outline' },
    { name: 'universities', label: t('nav.study'), icon: 'school', iconOn: 'school-outline' },
    { name: 'applications', label: t('nav.applications'), icon: 'document-text', iconOn: 'document-text-outline' },
    { name: 'documents', label: t('nav.documents'), icon: 'folder-open', iconOn: 'folder-open-outline' },
    { name: 'messages', label: t('nav.messages'), icon: 'chatbubble-ellipses', iconOn: 'chatbubble-ellipses-outline' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: palette.ink }}>
      <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.ink, direction } }}>
        {tabs.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name === 'index' ? '(home)' : tab.name} options={{ title: tab.label }} />
        ))}
      </Tabs>
      <View style={{ position: 'absolute', right: 0, bottom: 0, left: 0, zIndex: 10 }}>
        <TabBar
          variant="student"
          tabs={tabs}
          current={segment}
          onSelect={(name) => router.navigate((name === 'index' ? '/student' : `/student/${name}`) as Parameters<typeof router.navigate>[0])}
        />
      </View>
    </View>
  );
}
