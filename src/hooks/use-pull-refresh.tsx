import { useTheme } from '@/theme/use-theme';
import { useRef, useState } from 'react';
import { RefreshControl } from 'react-native';

import { palette } from '@/theme/tokens';

export function usePullRefresh(refetch: () => Promise<unknown>) {
  const { palette } = useTheme();
  const pulling = useRef(false);
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    if (pulling.current) return;
    pulling.current = true;
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      pulling.current = false;
      setRefreshing(false);
    }
  }

  return (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand}
      colors={[palette.brand]} progressBackgroundColor={palette.surface} />
  );
}
