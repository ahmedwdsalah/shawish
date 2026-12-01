import * as Updates from 'expo-updates';
import { useEffect } from 'react';
import { Alert, AppState } from 'react-native';
import i18n from '@/i18n';

export function useUpdatePrompt() {
  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;
    let mounted = true;
    let busy = false;

    async function check() {
      if (!mounted || busy || AppState.currentState !== 'active') return;
      busy = true;
      try {
        const update = await Updates.checkForUpdateAsync();
        if (mounted && AppState.currentState === 'active' && (update.isAvailable || update.isRollBackToEmbedded)) {
          await new Promise<void>((resolve) => {
            Alert.alert(i18n.t('updates.title'), i18n.t('updates.body'), [
              { text: i18n.t('updates.later'), style: 'cancel', onPress: resolve },
              { text: i18n.t('updates.install'), onPress: async () => {
                try {
                  const fetched = await Updates.fetchUpdateAsync();
                  if (mounted && AppState.currentState === 'active' && (fetched.isNew || fetched.isRollBackToEmbedded)) {
                    await Updates.reloadAsync();
                  }
                } catch {
                  if (mounted) Alert.alert(i18n.t('updates.error'));
                } finally {
                  resolve();
                }
              } },
            ], { cancelable: false });
          });
        }
      } catch {
        // Offline launches keep the running bundle and retry on the next foreground.
      } finally {
        busy = false;
      }
    }

    void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => { mounted = false; subscription.remove(); };
  }, []);
}
