import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/text';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { palette, radius, spacing } from '@/theme/tokens';

interface ToastContextValue {
  show: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({ show: () => undefined });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const [message, setMessage] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(progress, { toValue: 0, duration: reduced ? 0 : 160, useNativeDriver: true }).start(() => setMessage(null));
  }, [progress, reduced]);

  const show = useCallback(
    (value: string) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(value);
      Animated.timing(progress, { toValue: 1, duration: reduced ? 0 : 180, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 2400);
    },
    [hide, progress, reduced],
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message ? (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[
            styles.toast,
            {
              bottom: insets.bottom + 78,
              opacity: progress,
              transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
            },
          ]}
        >
          <AppText variant="label" align="center" color={palette.text}>
            {message}
          </AppText>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '88%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 0,
  },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
