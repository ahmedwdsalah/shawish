import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Reicon } from '@/components/ui/icon';
import { UniversityLogo } from '@/components/domain/cards';
import { universityCampusImages, UniversityCampusPhoto } from '@/components/domain/university-campus';
import { IconButton } from '@/components/ui/button';
import { DataList } from '@/components/ui/data-list';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { AppText } from '@/components/ui/text';
import { useToast } from '@/components/ui/toast';
import { useToggleSavedUniversity } from '@/data/mutations';
import { useSavedUniversities } from '@/data/queries';
import { useSession } from '@/data/store';
import type { University } from '@/domain/types';
import { formatNumber } from '@/lib/format';
import { useLocale } from '@/i18n/use-locale';
import { palette, radius, spacing } from '@/theme/tokens';

function SavedUniversityTile({ university, onOpen, onRemove }: { university: University; onOpen: () => void; onRemove: () => void }) {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { t } = useTranslation();
  const { locale } = useLocale();
  const name = locale === 'ar' ? university.nameAr : university.name;
  const hasPhoto = universityCampusImages(university.logo).length > 0;

  return (
    <View style={styles.tile}>
      <View style={styles.tileImage}>
        {hasPhoto ? (
          <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={StyleSheet.absoluteFill}>
            <UniversityCampusPhoto logo={university.logo} style={StyleSheet.absoluteFill} accessibilityLabel={t('universities.campusPhoto', { name })} accessible={false} />
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={styles.logoTile}>
            <UniversityLogo logo={university.logo} size={72} radiusValue={radius.lg} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('universities.unsave')}
          onPress={onRemove}
          hitSlop={8}
          style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}
        >
          <Reicon name="bookmark" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={name} onPress={onOpen} style={styles.tileDetails}>
        <AppText variant="bodyMedium" numberOfLines={2}>{name}</AppText>
        <AppText variant="caption" tone="muted" numberOfLines={1}>{university.city}</AppText>
        <AppText variant="caption" tone="brand" numberOfLines={1}>
          {t('universities.tuitionFrom', { amount: formatNumber(university.tuitionFromUsd) })}
        </AppText>
      </Pressable>
    </View>
  );
}

export default function SavedUniversitiesScreen() {
  const { mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const router = useRouter();
  const { t } = useTranslation();
  const toast = useToast();
  const studentId = useSession((state) => state.session?.studentId);
  const { data, isLoading, isError, refetch } = useSavedUniversities();
  const toggleSaved = useToggleSavedUniversity();
  const universities = data ?? [];
  const back = () => router.canGoBack() ? router.back() : router.replace('/student/universities');

  const remove = (universityId: string) => {
    if (!studentId || toggleSaved.isPending) return;
    toggleSaved.mutate({ studentId, universityId }, { onSuccess: () => toast.show(t('universities.unsave')) });
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <IconButton icon="chevron-back" accessibilityLabel={t('common.back')} onPress={back} variant="surface" />
          <View style={styles.heading}>
            <AppText variant="heading">{t('universities.savedTitle')}</AppText>
            <AppText variant="caption" tone="muted">{universities.length}</AppText>
          </View>
          {universities.length >= 2 ? (
            <IconButton icon="git-compare-outline" accessibilityLabel={t('universities.compare')} onPress={() => router.push('/compare')} variant="surface" />
          ) : <View style={styles.trailingSpace} />}
        </View>

        {isLoading ? (
          <View style={styles.pad}><ListSkeleton rows={5} /></View>
        ) : isError ? (
          <View style={styles.pad}><ErrorState onRetry={() => { void refetch(); }} /></View>
        ) : universities.length ? (
          <DataList
            data={universities}
            keyExtractor={(item) => item.id}
            query={{ isLoading: false, isError: false, refetch }}
            numColumns={2}
            masonry
            separator={spacing.lg}
            renderItem={({ item }) => (
              <SavedUniversityTile university={item} onOpen={() => router.push(`/university/${item.id}`)} onRemove={() => remove(item.id)} />
            )}
            empty={{ icon: 'bookmark-outline', title: t('universities.savedEmpty'), actionLabel: t('home.browseUniversities'), onAction: () => router.push('/student/universities') }}
            contentStyle={styles.grid}
          />
        ) : (
          <EmptyState icon="bookmark-outline" title={t('universities.savedEmpty')} actionLabel={t('home.browseUniversities')} onAction={() => router.push('/student/universities')} />
        )}
      </SafeAreaView>
    </>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ink },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  heading: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  trailingSpace: { width: 36, height: 36 },
  pad: { padding: spacing.xl },
  grid: { paddingTop: spacing.md, paddingHorizontal: spacing.md },
  tile: { flex: 1, marginHorizontal: spacing.xs, gap: spacing.md },
  tileImage: { height: 190, overflow: 'hidden', borderRadius: radius.xl, backgroundColor: palette.surfaceRaised },
  logoTile: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  removeButton: { position: 'absolute', top: spacing.md, end: spacing.md, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  tileDetails: { gap: 2, paddingHorizontal: spacing.xs, paddingBottom: spacing.xs },
  pressed: { opacity: 0.75 },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
