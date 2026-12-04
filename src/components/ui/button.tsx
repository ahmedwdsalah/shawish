import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/text';
import { palette, radius, spacing } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'tonal' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Reicon.glyphMap;
  iconPosition?: 'leading' | 'trailing';
  labelColor?: string;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  haptic?: 'light' | 'medium' | 'none';
}



export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'leading',
  labelColor,
  loading = false,
  fullWidth = false,
  disabled,
  style,
  haptic = 'light',
  onPress,
  ...rest
}: ButtonProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const containerByVariant: Record<Variant, ViewStyle> = {
    primary: { backgroundColor: palette.text, borderColor: palette.text },
    secondary: { backgroundColor: 'transparent', borderColor: palette.borderStrong },
    tonal: { backgroundColor: palette.surfaceRaised, borderColor: palette.surfaceRaised },
    ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
    danger: { backgroundColor: 'transparent', borderColor: palette.red },
  };

  const labelTone: Record<Variant, string> = {
    primary: palette.textInverse,
    secondary: palette.text,
    tonal: palette.text,
    ghost: palette.text,
    danger: palette.red,
  };
  const isDisabled = disabled || loading;
  const height = size === 'sm' ? 32 : 40;
  const iconSize = size === 'sm' ? 15 : 16;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(isDisabled), busy: loading }}
      disabled={isDisabled}
      android_ripple={variant === 'ghost' ? undefined : { color: 'rgba(255,255,255,0.12)', borderless: false }}
      onPress={(event) => {
        if (haptic !== 'none') {
          void Haptics.impactAsync(haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
        }
        onPress?.(event);
      }}
      style={({ pressed }) => [
        styles.base,
        containerByVariant[variant],
        {
          height,
          paddingHorizontal: size === 'sm' ? spacing.lg : spacing.xl,
          opacity: isDisabled ? 0.45 : pressed ? 0.86 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? palette.textInverse : palette.text} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'leading' ? <Reicon name={icon} size={iconSize} color={labelColor ?? labelTone[variant]} /> : null}
          <AppText variant={size === 'sm' ? 'label' : 'bodyMedium'} weight="bold" color={labelColor ?? labelTone[variant]} numberOfLines={1}>
            {label}
          </AppText>
          {icon && iconPosition === 'trailing' ? <Reicon name={icon} size={iconSize} color={labelColor ?? labelTone[variant]} /> : null}
        </View>
      )}
    </Pressable>
  );
}

export interface IconButtonProps {
  icon: keyof typeof Reicon.glyphMap;
  onPress?: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  iconColor?: string;
  variant?: 'plain' | 'surface';
  badge?: number;
  disabled?: boolean;
}

export function IconButton({ icon, onPress, accessibilityLabel, size = 36, iconSize = 20, iconColor, variant = 'plain', badge, disabled }: IconButtonProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          backgroundColor: variant === 'surface' ? palette.surfaceRaised : 'transparent',
          borderWidth: 0,
          opacity: disabled ? 0.4 : pressed ? 0.6 : 1,
        },
      ]}
    >
      <Reicon name={icon} size={iconSize} color={iconColor ?? palette.text} />
      {badge && badge > 0 ? (
        <View style={styles.badge}>
          <AppText variant="micro" weight="bold" color={palette.brandInk}>
            {badge > 9 ? '9+' : badge}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconButton: { alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2,
    end: 0,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: palette.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
