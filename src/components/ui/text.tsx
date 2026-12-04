import { useTheme } from '@/theme/use-theme';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { useIsRTL } from '@/i18n/use-locale';
import { fontFamily, palette, typeScale, type TypeToken } from '@/theme/tokens';

export type TextTone = 'default' | 'muted' | 'faint' | 'brand' | 'danger' | 'success' | 'inverse' | 'info';



export interface AppTextProps extends TextProps {
  variant?: TypeToken;
  tone?: TextTone;
  align?: 'start' | 'center' | 'end';
  weight?: keyof typeof fontFamily;
  color?: string;
}

export function AppText({ variant = 'body', tone = 'default', align = 'start', weight, color, style, children, ...rest }: AppTextProps) {
  const { palette } = useTheme();
  const toneColor: Record<TextTone, string> = {
    default: palette.text,
    muted: palette.textMuted,
    faint: palette.textFaint,
    brand: palette.brand,
    danger: palette.red,
    success: palette.green,
    inverse: palette.textInverse,
    info: palette.blue,
  };
  const isRTL = useIsRTL();
  const token = typeScale[variant];
  const textAlign: TextStyle['textAlign'] =
    align === 'center' ? 'center' : align === 'end' ? (isRTL && Platform.OS !== 'ios' ? 'left' : 'right') : isRTL && Platform.OS !== 'ios' ? 'right' : 'left';

  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: weight ? fontFamily[weight] : token.family,
          fontSize: token.size,
          lineHeight: token.lineHeight,
          color: color ?? toneColor[tone],
          textAlign,
          writingDirection: isRTL ? 'rtl' : 'ltr',
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
