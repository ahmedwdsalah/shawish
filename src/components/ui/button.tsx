import { Ionicons } from '@expo/vector-icons';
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
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'leading' | 'trailing';
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  haptic?: 'light' | 'medium' | 'none';
}

const containerByVariant: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  secondary: { backgroundColor: 'transparent', borderColor: palette.borderStrong },
  tonal: { backgroundColor: palette.surfaceRaised, borderColor: palette.surfaceRaised },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  danger: { backgroundColor: 'transparent', borderColor: palette.red },
};

const labelTone: Record<Variant, string> = {
  primary: '#000000',
  secondary: palette.text,
  tonal: palette.text,
  ghost: palette.text,
  danger: palette.red,
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'leading',
  loading = false,
  fullWidth = false,
  disabled,
  style,
  haptic = 'light',
  onPress,
  ...rest
}: ButtonProps) {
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
        <ActivityIndicator size="small" color={variant === 'primary' ? '#000000' : palette.text} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'leading' ? <Ionicons name={icon} size={iconSize} color={labelTone[variant]} /> : null}
          <AppText variant={size === 'sm' ? 'label' : 'bodyMedium'} weight="bold" color={labelTone[variant]} numberOfLines={1}>
            {label}
          </AppText>
          {icon && iconPosition === 'trailing' ? <Ionicons name={icon} size={iconSize} color={labelTone[variant]} /> : null}
        </View>
      )}
    </Pressable>
  );
}

export interface IconButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  variant?: 'plain' | 'surface';
  badge?: number;
  disabled?: boolean;
}

export function IconButton({ icon, onPress, accessibilityLabel, size = 36, iconSize = 20, variant = 'plain', badge, disabled }: IconButtonProps) {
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
      <Ionicons name={icon} size={iconSize} color={palette.text} />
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

const styles = StyleSheet.create({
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
