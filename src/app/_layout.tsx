import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LocaleProvider, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ShawishLaunch from '@/features/launch/expo/ShawishLaunch';
import { ToastProvider } from '@/components/ui/toast';
import { useLocale } from '@/i18n/use-locale';
import { useUpdatePrompt } from '@/hooks/use-update-prompt';
import { fontFamily, palette } from '@/theme/tokens';

SplashScreen.setOptions({ fade: false });
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: { retry: 0 },
  },
});

export default function RootLayout() {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const { direction } = useLocale();
  const pathname = usePathname();
  useUpdatePrompt();

  const [destinationLaidOut, setDestinationLaidOut] = useState(false);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <ToastProvider>
              <LocaleProvider direction={direction}>
                <StatusBar style={pathname === '/welcome' || pathname === '/student' || themeMode === 'dark' ? 'light' : 'dark'} />
                <View style={[styles.root, { direction }]}>
                  <Stack
                    screenLayout={({ route, children }) => (
                      <View style={[styles.root, { direction }]} onLayout={route.name === 'index' ? undefined : () => setDestinationLaidOut(true)}>
                        {children}
                      </View>
                    )}
                    screenOptions={{
                      headerStyle: { backgroundColor: palette.ink },
                      headerTintColor: palette.text,
                      headerTitleStyle: { fontFamily: fontFamily.bold, fontSize: 17, color: palette.text },
                      headerShadowVisible: false,
                      headerBackButtonDisplayMode: 'minimal',
                      contentStyle: { backgroundColor: palette.ink },
                      animation: 'slide_from_right',
                    }}
                  >
                    <Stack.Screen name="index" options={{ headerShown: false }} />
                    <Stack.Screen name="welcome" options={{ headerShown: false }} />
                    <Stack.Screen name="sign-in" options={{ headerShown: false, gestureEnabled: false }} />
                    <Stack.Screen name="sign-up" options={{ headerShown: false, gestureEnabled: false }} />
                    <Stack.Screen name="forgot-password" options={{ headerShown: false, gestureEnabled: false }} />
                    <Stack.Screen name="role-selection" options={{ headerShown: false }} />
                    <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
                    <Stack.Screen name="student" options={{ headerShown: false, animation: 'fade' }} />
                    <Stack.Screen name="staff" options={{ headerShown: false, animation: 'fade' }} />
                    <Stack.Screen name="admin" options={{ headerShown: false, animation: 'fade' }} />
                    <Stack.Screen name="application/new" options={{ presentation: 'modal' }} />
                  </Stack>
                </View>
              </LocaleProvider>
            </ToastProvider>
          </QueryClientProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
      <ShawishLaunch ready={destinationLaidOut} />
    </GestureHandlerRootView>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.ink },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
