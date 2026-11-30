import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/form';
import { ScrollScreen } from '@/components/ui/screen';
import { AppSheet } from '@/components/ui/sheet';
import { Card, Divider, ListRow, SectionHeader } from '@/components/ui/surfaces';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useSendMessage } from '@/data/mutations';
import { useAgency, useThreads } from '@/data/queries';
import { useSession } from '@/data/store';
import { palette, spacing } from '@/theme/tokens';

export default function HelpScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();
  const { data: agency } = useAgency();
  const { data: threads } = useThreads();
  const sendMessage = useSendMessage();
  const session = useSession((state) => state.session);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState('');

  const faqs = [1, 2, 3, 4, 5].map((index) => ({
    q: t(`help.faq${index}Q` as 'help.faq1Q'),
    a: t(`help.faq${index}A` as 'help.faq1A'),
  }));

  const openExternal = (url: string) => {
    void Linking.openURL(url).catch(() => toast.show(t('app.forbidden')));
  };

  const submitQuestion = () => {
    const thread = threads?.[0];
    if (!thread || !question.trim()) return;
    sendMessage.mutate(
      { threadId: thread.thread.id, body: question.trim() },
      {
        onSuccess: () => {
          setQuestion('');
          setAskOpen(false);
          toast.show(t('help.sent'));
          router.push(`/chat/${thread.thread.id}`);
        },
      },
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: t('help.title') }} />
      <ScrollScreen>
        <View>
          <SectionHeader title={t('help.faq')} />
          <Card padded={false}>
            {faqs.map((faq, index) => (
              <View key={faq.q}>
                {index > 0 ? <Divider inset={spacing.xl} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: openFaq === index }}
                  onPress={() => setOpenFaq(openFaq === index ? null : index)}
                  style={({ pressed }) => [styles.faqRow, pressed && { opacity: 0.75 }]}
                >
                  <View style={styles.faqBody}>
                    <AppText variant="bodyMedium" numberOfLines={3}>
                      {faq.q}
                    </AppText>
                    {openFaq === index ? (
                      <AppText variant="caption" tone="muted">
                        {faq.a}
                      </AppText>
                    ) : null}
                  </View>
                  <Ionicons name={openFaq === index ? 'remove' : 'add'} size={18} color={palette.textFaint} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        {session?.role === 'student' ? (
          <Button label={t('help.supportTitle')} icon="help-buoy-outline" onPress={() => setAskOpen(true)} fullWidth />
        ) : null}

        <View>
          <SectionHeader title={t('help.contact')} />
          <Card padded={false}>
            <ListRow
              title={agency?.phone ?? ''}
              subtitle={t('settings.callAgency')}
              leading={<Ionicons name="call-outline" size={17} color={palette.textMuted} />}
              onPress={() => openExternal(`tel:${(agency?.phone ?? '').replace(/\s/g, '')}`)}
            />
            <Divider inset={spacing.xl} />
            <ListRow
              title={agency?.email ?? ''}
              subtitle={t('settings.emailAgency')}
              leading={<Ionicons name="mail-outline" size={17} color={palette.textMuted} />}
              onPress={() => openExternal(`mailto:${agency?.email ?? ''}`)}
            />
            <Divider inset={spacing.xl} />
            <ListRow
              title={t('settings.whatsappAgency')}
              subtitle={agency?.whatsapp ?? ''}
              leading={<Ionicons name="logo-whatsapp" size={17} color={palette.textMuted} />}
              onPress={() => openExternal(`https://wa.me/${(agency?.whatsapp ?? '').replace(/[^0-9]/g, '')}`)}
            />
          </Card>
        </View>

        <View>
          <SectionHeader title={t('help.offices')} meta={agency?.workingHours} />
          <Card style={styles.officeCard}>
            {(agency?.offices ?? []).map((office) => (
              <View key={office.id} style={styles.officeRow}>
                <View style={styles.officeIcon}>
                  <Ionicons name="location-outline" size={15} color={palette.brand} />
                </View>
                <View style={styles.officeBody}>
                  <AppText variant="bodyMedium">{office.name}</AppText>
                  <AppText variant="caption" tone="faint">
                    {office.city}, {office.country}
                  </AppText>
                </View>
              </View>
            ))}
            <AppText variant="caption" tone="faint">
              {t('help.hours')}: {agency?.workingHours}
            </AppText>
          </Card>
        </View>

        <AppText variant="caption" tone="faint" align="center">
          {t('help.demoNote')}
        </AppText>
      </ScrollScreen>

      <AppSheet visible={askOpen} onClose={() => setAskOpen(false)} title={t('help.supportTitle')} subtitle={t('help.supportBody')}>
        <Field label={t('help.message')} value={question} onChangeText={setQuestion} multiline placeholder={t('help.supportBody')} />
        <Button
          label={t('help.send')}
          onPress={submitQuestion}
          loading={sendMessage.isPending}
          disabled={!question.trim() || !threads?.length}
          fullWidth
        />
        {!threads?.length ? (
          <AppText variant="caption" tone="danger" align="center">
            {t('messages.emptyBody')}
          </AppText>
        ) : null}
        <AppText variant="caption" tone="faint" align="center">
          {t('help.sentBody')}
        </AppText>
      </AppSheet>
    </>
  );
}

const styles = StyleSheet.create({
  faqRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  faqBody: { flex: 1, gap: spacing.sm },
  officeCard: { gap: spacing.lg },
  officeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  officeIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: palette.brandWash, alignItems: 'center', justifyContent: 'center' },
  officeBody: { flex: 1, gap: 1 },
});
