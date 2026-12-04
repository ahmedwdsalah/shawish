import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { Field, SwitchRow } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Card, Divider, SectionHeader, StatusPill } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useUpdateStatusConfig } from '@/data/mutations';
import { useConfig } from '@/data/queries';
import { usePermissions } from '@/data/store';
import type { WorkflowStatus } from '@/domain/types';
import { palette, radius, spacing } from '@/theme/tokens';

const tones: WorkflowStatus['tone'][] = ['neutral', 'info', 'brand', 'accent', 'teal', 'success', 'danger'];

export default function StatusConfigScreen() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const toast = useToast();
  const can = usePermissions();
  const { data, isLoading } = useConfig();
  const updateStatus = useUpdateStatusConfig();
  const [editing, setEditing] = useState<WorkflowStatus | null>(null);
  const [label, setLabel] = useState('');
  const [labelAr, setLabelAr] = useState('');
  const [tone, setTone] = useState<WorkflowStatus['tone']>('neutral');
  const [active, setActive] = useState(true);
  const [terminal, setTerminal] = useState(false);

  if (!can('workflow.manage')) {
    return (
      <>
        <Stack.Screen options={{ title: t('admin.statuses') }} />
        <EmptyState icon="lock-closed-outline" title={t('app.restrictedTitle')} body={t('app.restrictedBody')} />
      </>
    );
  }

  const open = (status: WorkflowStatus) => {
    setEditing(status);
    setLabel(status.label);
    setLabelAr(status.labelAr);
    setTone(status.tone);
    setActive(status.active);
    setTerminal(status.isTerminal);
  };

  const save = () => {
    if (!editing) return;
    updateStatus.mutate(
      { key: editing.key, patch: { label, labelAr, tone, active, isTerminal: terminal } },
      {
        onSuccess: () => {
          setEditing(null);
          toast.show(t('admin.saveSuccess'));
        },
      },
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: t('admin.statuses') }} />
      {isLoading ? (
        <View style={styles.pad}>
          <ListSkeleton rows={6} />
        </View>
      ) : (
        <ScrollScreen>
          <SectionHeader title={t('admin.statuses')} meta={t('admin.statusesHint')} />
          <Card padded={false}>
            {(data?.statuses ?? []).map((status, index) => (
              <View key={status.key}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <Pressable accessibilityRole="button" onPress={() => open(status)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
                  <View style={styles.orderBadge}>
                    <AppText variant="micro" tone="faint">
                      {status.order}
                    </AppText>
                  </View>
                  <View style={styles.rowBody}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {status.label}
                    </AppText>
                    <AppText variant="caption" tone="faint" numberOfLines={1}>
                      {status.labelAr} {status.isTerminal ? `· ${t('admin.statusTerminal')}` : ''}
                    </AppText>
                  </View>
                  <StatusPill label={status.active ? t('admin.published') : t('admin.draft')} tone={status.active ? status.tone : 'neutral'} size="sm" dot={false} />
                  <Reicon name="chevron-forward" size={15} color={palette.textFaint} />
                </Pressable>
              </View>
            ))}
          </Card>
          <AppText variant="caption" tone="faint">
            {t('universities.catalogNote')}
          </AppText>
        </ScrollScreen>
      )}

      <AppSheet visible={Boolean(editing)} onClose={() => setEditing(null)} title={editing ? editing.label : ''}>
        <Field label={t('admin.statusLabel')} value={label} onChangeText={setLabel} />
        <Field label={t('admin.statusLabelAr')} value={labelAr} onChangeText={setLabelAr} />
        <View style={{ gap: spacing.md }}>
          <AppText variant="label" tone="muted">
            {t('admin.tone')}
          </AppText>
          <View style={styles.tones}>
            {tones.map((value) => (
              <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: tone === value }} onPress={() => setTone(value)}>
                <StatusPill label={value} tone={value} size="sm" />
              </Pressable>
            ))}
          </View>
        </View>
        <SwitchRow title={t('admin.statusActive')} value={active} onValueChange={setActive} />
        <SwitchRow title={t('admin.statusTerminal')} value={terminal} onValueChange={setTerminal} />
        <Button label={t('common.save')} onPress={save} loading={updateStatus.isPending} fullWidth />
        <Button label={t('common.cancel')} variant="ghost" onPress={() => setEditing(null)} fullWidth haptic="none" />
      </AppSheet>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  pad: { padding: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  orderBadge: { width: 22, height: 22, borderRadius: radius.xs, backgroundColor: palette.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  rowBody: { flex: 1, gap: 1 },
  tones: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
