import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import motion from './motion.json';

// Keep these assets adjacent to ../expo in the delivered folder.
const images: Record<string, ImageSourcePropType> = {
  'cap-top.png': require('../assets/cap-top.png'),
  'cap-base.png': require('../assets/cap-base.png'),
  'tassel.png': require('../assets/tassel.png'),
  'letter-0.png': require('../assets/letter-0.png'),
  'letter-1.png': require('../assets/letter-1.png'),
  'letter-2.png': require('../assets/letter-2.png'),
  'letter-3.png': require('../assets/letter-3.png'),
  'letter-4.png': require('../assets/letter-4.png'),
  'letter-5.png': require('../assets/letter-5.png'),
  'letter-6.png': require('../assets/letter-6.png'),
  'tagline.png': require('../assets/tagline.png'),
};

/** Mount once above the existing router, as the last child of a flex:1 root.
 * ready means the real destination has resolved AND is mounted/laid out.
 * Call preventAutoHideAsync at root module scope, NOT here in an effect.
 */
export default function ShawishLaunch({ ready }: { ready: boolean }) {
  const progress = useRef(new Animated.Value(0)).current;
  const [laidOut, setLaidOut] = useState(false);
  const [finished, setFinished] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (!ready || !laidOut || started.current) return;
    started.current = true;
    let cancelled = false;
    let animation: Animated.CompositeAnimation | undefined;
    // Fail open if an OS/native call never resolves. Keep this above the real UI
    // only until ready; it must never strand users on the launch artwork.
    const watchdog = setTimeout(() => {
      if (!cancelled) {
        animation?.stop();
        void SplashScreen.hideAsync().catch(() => undefined);
        setFinished(true);
      }
    }, 3500);
    async function run() {
      let reduceMotion = false;
      try { reduceMotion = await AccessibilityInfo.isReduceMotionEnabled(); } catch { /* use normal motion */ }
      if (cancelled) return;
      try { await SplashScreen.hideAsync(); } catch { /* already hidden, continue */ }
      if (cancelled) return;
      if (reduceMotion) { clearTimeout(watchdog); setFinished(true); return; }
      animation = Animated.timing(progress, {
        toValue: 1, duration: motion.durationMs, easing: Easing.linear, useNativeDriver: true,
      });
      animation.start(() => {
        if (!cancelled) { clearTimeout(watchdog); setFinished(true); }
      });
    }
    void run();
    return () => { cancelled = true; clearTimeout(watchdog); animation?.stop(); started.current = false; };
  }, [ready, laidOut, progress]);

  if (finished) return null;
  return (
    <View style={styles.overlay} onLayout={() => setLaidOut(true)} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: motion.background, opacity: progress.interpolate({ inputRange: motion.inputRange, outputRange: motion.backgroundOpacity }) }]} />
      {motion.tracks.map((track) => {
        const interp = (index: number) => progress.interpolate({ inputRange: motion.inputRange, outputRange: track.frames.map((f) => f[index]) });
        const rotation = progress.interpolate({ inputRange: motion.inputRange, outputRange: track.frames.map((f) => `${f[3]}deg`) });
        return <Animated.View key={track.file} style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -track.width / 2, marginTop: -track.height / 2, width: track.width, height: track.height, opacity: interp(4), transform: [{ translateX: interp(0) }, { translateY: interp(1) }, { rotate: rotation }, { scale: interp(2) }] }}>
          <Image source={images[track.file]} style={styles.art} resizeMode="contain" fadeDuration={0} />
        </Animated.View>;
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10000, elevation: 10000, overflow: 'hidden' },
  art: { width: '100%', height: '100%' },
});
