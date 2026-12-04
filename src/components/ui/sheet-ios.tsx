import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View, useWindowDimensions, type ViewProps } from 'react-native';
import { requireNativeView } from 'expo';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/text';
import { useLocale } from '@/i18n/use-locale';
import { palette, spacing } from '@/theme/tokens';

export interface SheetIOSProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  testID?: string;
}

type NativeEvent<T> = { nativeEvent: T };
type NativeProps = ViewProps & {
  layoutRoot: boolean;
  isPresented: boolean;
  ready: boolean;
  contentHeight: number;
  maximumTopInset: number;
  surfaceColor: string;
  cornerRadius: number;
  presenterCornerRadius: number;
  dimOpacity: number;
  closeSize: number;
  closeGap: number;
  closeLabel: string;
  onPresent: () => void;
  onDismiss: () => void;
  onViewportChange: (event: NativeEvent<{ width: number; height: number; bottomInset: number }>) => void;
  onPresentationError: (event: NativeEvent<{ message: string }>) => void;
};

const NativeSheet = requireNativeView<NativeProps>('KktcFittedSheet');

const TOP_PADDING = 12;
const CLOSE_CLEARANCE = 70;
const PANEL_FRACTION = 0.775;
const CORNER_RADIUS = 12;
const PRESENTER_CORNER_RADIUS = 30;
const DIM_OPACITY = 0.55;
const CLOSE_SIZE = 48;
const CLOSE_GAP = 22;

/**
 * The sheet presentation used across the app on iOS: a native FittedSheets
 * controller that shrinks the screen behind it and sizes itself to its content.
 */
export function AppSheetIOS({ visible, onClose, title, subtitle, children, testID }: SheetIOSProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { direction } = useLocale();
  const [mounted, setMounted] = useState(visible);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [viewport, setViewport] = useState({
    width: window.width,
    height: window.height * PANEL_FRACTION,
    bottomInset: insets.bottom,
  });
  if (visible && !mounted) setMounted(true);
  if (!mounted && !visible) return null;

  const surface = palette.surface;
  const hasHeader = Boolean(title);
  const contentHeight = bodyHeight + (hasHeader ? headerHeight : 0) + TOP_PADDING;
  const ready = bodyHeight > 0 && (!hasHeader || headerHeight > 0);

  return (
    <NativeSheet
      style={[styles.host, { width: viewport.width, height: viewport.height, direction }]}
      layoutRoot
      isPresented={visible}
      ready={ready}
      contentHeight={contentHeight}
      maximumTopInset={insets.top + CLOSE_CLEARANCE}
      surfaceColor={surface}
      cornerRadius={CORNER_RADIUS}
      presenterCornerRadius={PRESENTER_CORNER_RADIUS}
      dimOpacity={DIM_OPACITY}
      closeSize={CLOSE_SIZE}
      closeGap={CLOSE_GAP}
      closeLabel={t('common.close')}
      onPresent={() => {}}
      onDismiss={() => {
        Keyboard.dismiss();
        setMounted(false);
        onClose();
      }}
      onViewportChange={({ nativeEvent }) => setViewport(nativeEvent)}
      onPresentationError={({ nativeEvent }) => {
        console.error(`Unable to present sheet: ${nativeEvent.message}`);
        setMounted(false);
        onClose();
      }}
    >
      <View
        collapsable={false}
        accessibilityViewIsModal
        style={[styles.panel, { backgroundColor: surface, width: viewport.width, height: viewport.height, direction }]}
      >
        {visible ? <StatusBar style="light" /> : null}
        {hasHeader ? (
          <View onLayout={({ nativeEvent }) => setHeaderHeight(nativeEvent.layout.height)} style={styles.header}>
            <AppText variant="heading" numberOfLines={2}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="caption" tone="muted">
                {subtitle}
              </AppText>
            ) : null}
          </View>
        ) : null}
        <ScrollView
          testID={testID}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={(_, height) => setBodyHeight(height)}
          contentContainerStyle={styles.body}
          style={styles.fill}
        >
          {children}
        </ScrollView>
      </View>
    </NativeSheet>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  host: { backgroundColor: 'transparent' },
  panel: {
    flex: 1,
    borderTopLeftRadius: CORNER_RADIUS,
    borderTopRightRadius: CORNER_RADIUS,
    paddingTop: TOP_PADDING,
    overflow: 'hidden',
  },
  header: { paddingHorizontal: spacing.xl, gap: spacing.xs },
  fill: { flex: 1 },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing['3xl'] },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
