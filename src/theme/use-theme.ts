import { useSession } from '@/data/store';
import { lightPalette, palette as darkPalette } from '@/theme/tokens';

export function useTheme() {
  const mode = useSession((state) => state.appearance ?? 'dark');
  return { mode, palette: mode === 'light' ? lightPalette : darkPalette };
}
