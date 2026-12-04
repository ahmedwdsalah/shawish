import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { Reicon } from '@/components/ui/icon';
import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useRelativeLabel } from '@/components/domain/cards';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { ScrollScreen } from '@/components/ui/screen';
import { Card, Chip, Divider, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useAudit } from '@/data/queries';
import { formatTime } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

type EntityFilter = 'all' | 'application' | 'document' | 'student' | 'task' | 'config';

const entities: EntityFilter[] = ['all', 'application', 'document', 'student', 'task', 'config'];

export default function AuditScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { locale } = useLocale();
  const relative = useRelativeLabel();
  const { data, isLoading, refetch } = useAudit(60);
  const refreshControl = usePullRefresh(refetch);
  const [entity, setEntity] = useState<EntityFilter>('all');

  const list = useMemo(() => (data ?? []).filter((event) => entity === 'all' || event.entity === entity), [data, entity]);

  return (
    <>
      <Stack.Screen options={{ title: t('admin.audit') }} />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : (
        <ScrollScreen
          refreshControl={refreshControl}
        >
          <SectionHeader title={t('admin.audit')} meta={t('admin.auditHint')} />
          <View style={styles.chips}>
            {entities.map((entry) => (
              <Chip
                key={entry}
                label={entry === 'all' ? t('common.all') : entry === 'config' ? t('admin.manage') : entry === 'student' ? t('roles.student') : t(`nav.${entry === 'application' ? 'applications' : entry === 'document' ? 'documents' : 'tasks'}`)}
                selected={entity === entry}
                onPress={() => setEntity(entry)}
              />
            ))}
          </View>
          <Card padded={false}>
            {list.map((event, index) => (
              <View key={event.id}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <View style={styles.row}>
                  <View style={styles.icon}>
                    <Reicon
                      name={
                        event.entity === 'document'
                          ? 'document-text-outline'
                          : event.entity === 'application'
                            ? 'funnel-outline'
                            : event.entity === 'task'
                              ? 'checkbox-outline'
                              : event.entity === 'config'
                                ? 'options-outline'
                                : 'person-outline'
                      }
                      size={14}
                      color={palette.textMuted}
                    />
                  </View>
                  <View style={styles.body}>
                    <AppText variant="caption" numberOfLines={2}>
                      {event.action}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={1}>
                      {event.actorName} · {relative(event.at)} · {formatTime(event.at, locale)}
                    </AppText>
                    {event.detail ? (
                      <AppText variant="caption" tone="muted" numberOfLines={2}>
                        {event.detail}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
            {!list.length ? <EmptyState icon="pulse-outline" title={t('admin.auditEmpty')} compact /> : null}
          </Card>
        </ScrollScreen>
      )}
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  chips: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  icon: { width: 26, height: 26, borderRadius: 13, backgroundColor: palette.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 1 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
