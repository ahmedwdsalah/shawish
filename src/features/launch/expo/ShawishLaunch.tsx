import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import Animated, { cancelAnimation, Easing, Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export default function ShawishLaunch({ ready }: { ready: boolean }) {
  const progress = useSharedValue(0);
  const [laidOut, setLaidOut] = useState(false);
  const [finished, setFinished] = useState(false);
  const started = useRef(false);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { t } = useTranslation();
  const finish = useCallback(() => {
    if (watchdog.current) clearTimeout(watchdog.current);
    setFinished(true);
  }, []);

  const backdrop = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0, 0.78, 1], [1, 1, 0], Extrapolation.CLAMP),
  }));
  const logo = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.get(), [0, 0.45], [0, -38], Extrapolation.CLAMP) },
      { scale: interpolate(progress.get(), [0, 0.45], [1, 0.94], Extrapolation.CLAMP) },
    ],
  }));
  const wordmark = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.12, 0.42], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(progress.get(), [0.12, 0.42], [12, 0], Extrapolation.CLAMP) }],
  }));
  const accent = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.3, 0.52], [0, 1], Extrapolation.CLAMP),
    transform: [{ scaleX: interpolate(progress.get(), [0.3, 0.55], [0.2, 1], Extrapolation.CLAMP) }],
  }));

  useEffect(() => {
    if (!ready || !laidOut || started.current) return;
    started.current = true;
    let cancelled = false;
    watchdog.current = setTimeout(() => {
      cancelAnimation(progress);
      void SplashScreen.hideAsync().catch(() => undefined);
      finish();
    }, 3500);

    async function run() {
      let reduceMotion = false;
      try { reduceMotion = await AccessibilityInfo.isReduceMotionEnabled(); } catch { /* use normal motion */ }
      if (cancelled) return;
      try { await SplashScreen.hideAsync(); } catch { /* already hidden */ }
      if (cancelled) return;
      if (reduceMotion) {
        finish();
        return;
      }
      progress.set(withTiming(1, { duration: 1800, easing: Easing.linear }, (completed) => {
        if (completed) scheduleOnRN(finish);
      }));
    }
    void run();
    return () => {
      cancelled = true;
      if (watchdog.current) clearTimeout(watchdog.current);
      cancelAnimation(progress);
      started.current = false;
    };
  }, [ready, laidOut, progress, finish]);

  if (finished) return null;
  return (
    <View style={styles.overlay} onLayout={() => setLaidOut(true)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
      <StatusBar style="dark" />
      <Animated.View style={[styles.canvas, backdrop]}>
        <Animated.View style={[styles.logo, logo]}>
          <Image source={require('../assets/native-splash.png')} style={styles.art} resizeMode="contain" fadeDuration={0} />
        </Animated.View>
        <Animated.View style={[styles.wordmark, wordmark]}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>{t('common.appName')}</Text>
          <Animated.View style={[styles.accent, accent]} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10000, elevation: 10000, overflow: 'hidden' },
  canvas: { ...StyleSheet.absoluteFill, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  logo: { position: 'absolute' },
  art: { width: 144, height: 144 },
  wordmark: { position: 'absolute', top: '50%', marginTop: 60, width: '85%', alignItems: 'center', gap: 14 },
  title: { color: '#182126', fontSize: 24, fontWeight: '700', letterSpacing: -0.5, textAlign: 'center' },
  accent: { width: 32, height: 3, borderRadius: 2, backgroundColor: '#008d55' },
});
