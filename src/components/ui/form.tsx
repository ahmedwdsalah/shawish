import { useTheme } from '@/theme/use-theme';
import { lightPalette, type Palette } from '@/theme/tokens';
import { Reicon } from '@/components/ui/icon';
import { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppSheet } from '@/components/ui/sheet';
import { AppText } from '@/components/ui/text';
import { useIsRTL, useLocale } from '@/i18n/use-locale';
import { formatDate, formatMonthYear, formatWeekday, monthGrid } from '@/lib/format';
import { palette, radius, spacing } from '@/theme/tokens';

export interface FieldProps {
  label?: string;
  value?: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  icon?: keyof typeof Reicon.glyphMap;
  secure?: boolean;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  maxLength?: number;
  editable?: boolean;
  style?: StyleProp<ViewStyle>;
  onBlur?: () => void;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  icon,
  secure,
  multiline,
  keyboardType,
  autoCapitalize = 'sentences',
  autoComplete,
  maxLength,
  editable = true,
  style,
  onBlur,
  inputRef,
  returnKeyType,
  onSubmitEditing,
}: FieldProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secure));
  const isRTL = useIsRTL();
  const inputIsLTR = secure || keyboardType === 'email-address' || keyboardType === 'phone-pad' || keyboardType === 'numeric' || keyboardType === 'number-pad' || keyboardType === 'decimal-pad' || autoComplete === 'email' || autoComplete === 'tel';
  const { t } = useTranslation();

  return (
    <View style={[styles.fieldWrap, style]}>
      {label ? (
        <AppText variant="label" tone="muted">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputShell,
          multiline && styles.inputShellMultiline,
          {
            borderColor: error ? palette.red : focused ? palette.borderFocus : 'transparent',
            backgroundColor: editable ? palette.input : palette.surfaceSunken,
          },
        ]}
      >
        {icon ? <Reicon name={icon} size={17} color={focused ? palette.brand : palette.textFaint} /> : null}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          placeholder={placeholder}
          placeholderTextColor={palette.textFaint}
          secureTextEntry={hidden}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          maxLength={maxLength}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          selectionColor={palette.brand}
          accessibilityLabel={label ?? placeholder}
          style={[styles.input, multiline && styles.inputMultiline, { textAlign: isRTL && !inputIsLTR ? 'right' : 'left', writingDirection: isRTL && !inputIsLTR ? 'rtl' : 'ltr' }]}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hidden ? t('auth.password') : t('auth.password')}
          >
            <Reicon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={17} color={palette.textFaint} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="faint">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
  icon?: keyof typeof Reicon.glyphMap;
}

export interface SelectFieldProps {
  label?: string;
  value?: string | null;
  placeholder?: string;
  options: SelectOption[];
  onSelect: (value: string) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
  searchable?: boolean;
  sheetTitle?: string;
  style?: StyleProp<ViewStyle>;
}

export function SelectField({
  label,
  value,
  placeholder,
  options,
  onSelect,
  error,
  hint,
  disabled,
  searchable,
  sheetTitle,
  style,
}: SelectFieldProps) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { t } = useTranslation();
  const selected = options.find((option) => option.value === value);
  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const needle = query.trim().toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(needle));
  }, [options, query]);

  return (
    <View style={[styles.fieldWrap, style]}>
      {label ? (
        <AppText variant="label" tone="muted">
          {label}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder ?? t('common.search')}
        accessibilityState={{ disabled: Boolean(disabled) }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.inputShell,
          {
            borderColor: error ? palette.red : open ? palette.borderFocus : palette.border,
            opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
          },
        ]}
      >
        {selected?.icon ? <Reicon name={selected.icon} size={17} color={palette.textMuted} /> : null}
        <AppText variant="body" tone={selected ? 'default' : 'faint'} numberOfLines={1} style={styles.selectValue}>
          {selected?.label ?? placeholder ?? ''}
        </AppText>
        <Reicon name="chevron-down" size={16} color={palette.textFaint} />
      </Pressable>
      {error ? (
        <AppText variant="caption" tone="danger">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="faint">
          {hint}
        </AppText>
      ) : null}

      <AppSheet
        visible={open}
        onClose={() => {
          setOpen(false);
          setQuery('');
        }}
        title={sheetTitle ?? label ?? placeholder}
      >
        {searchable ? (
          <View style={[styles.inputShell, { borderColor: palette.border }]}>
            <Reicon name="search" size={16} color={palette.textFaint} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('common.searchPlaceholder')}
              placeholderTextColor={palette.textFaint}
              selectionColor={palette.brand}
              style={styles.input}
              autoCorrect={false}
            />
          </View>
        ) : null}
        <View style={styles.optionList}>
          {filtered.map((option) => {
            const isSelected = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => {
                  onSelect(option.value);
                  setOpen(false);
                  setQuery('');
                }}
                style={({ pressed }) => [styles.optionRow, pressed && { opacity: 0.6 }]}
              >
                <View style={styles.optionBody}>
                  <AppText variant="bodyMedium" color={isSelected ? palette.brand : palette.text}>
                    {option.label}
                  </AppText>
                  {option.hint ? (
                    <AppText variant="caption" tone="faint">
                      {option.hint}
                    </AppText>
                  ) : null}
                </View>
                {isSelected ? <Reicon name="checkmark" size={18} color={palette.brand} /> : null}
              </Pressable>
            );
          })}
          {!filtered.length ? (
            <AppText variant="caption" tone="faint">
              {t('common.noResults')}
            </AppText>
          ) : null}
        </View>
      </AppSheet>
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder,
  autoFocus,
  style,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  const isRTL = useIsRTL();
  const { t } = useTranslation();
  return (
    <View style={[styles.searchBar, style]}>
      <Reicon name="search" size={17} color={palette.textFaint} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? t('common.searchPlaceholder')}
        placeholderTextColor={palette.textFaint}
        selectionColor={palette.brand}
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        returnKeyType="search"
        accessibilityLabel={placeholder ?? t('common.search')}
        style={[styles.searchInput, { textAlign: isRTL ? 'right' : 'left' }]}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('common.clear')}>
          <Reicon name="close-circle" size={17} color={palette.textFaint} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
  disabled,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const { palette, mode: themeMode } = useTheme();
  const styles = themedStyles[themeMode];
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchBody}>
        <AppText variant="bodyMedium">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: palette.borderStrong, true: palette.brand }}
        thumbColor={value ? '#FFFFFF' : palette.textMuted}
        accessibilityLabel={title}
      />
    </View>
  );
}

export function FormField<T extends FieldValues>({ control, name, ...props }: { control: Control<T>; name: Path<T> } & FieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          {...props}
          value={typeof field.value === 'string' ? field.value : field.value ? String(field.value) : ''}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

export function FormSelectField<T extends FieldValues>({
  control,
  name,
  ...props
}: { control: Control<T>; name: Path<T> } & Omit<SelectFieldProps, 'value' | 'onSelect'>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <SelectField
          {...props}
          value={typeof field.value === 'string' ? field.value : null}
          onSelect={field.onChange}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

const createThemedStyles = (palette: Palette) => StyleSheet.create({
  fieldWrap: { gap: spacing.sm },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: palette.input,
  },
  inputShellMultiline: { alignItems: 'flex-start', minHeight: 110, paddingVertical: spacing.md },
  input: { flex: 1, fontSize: 14, lineHeight: 20, color: palette.text, paddingVertical: 0 },
  inputMultiline: { minHeight: 84, textAlignVertical: 'top' },
  selectValue: { flex: 1 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
    backgroundColor: palette.surfaceRaised,
  },
  searchInput: { flex: 1, fontSize: 14, color: palette.text, paddingVertical: 0 },
  optionList: { gap: 2 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  optionBody: { flex: 1, gap: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
  switchBody: { flex: 1, gap: 1 },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  monthButton: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surfaceRaised },
  weekRow: { flexDirection: 'row', marginTop: spacing.md },
  weekCell: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs },
  dayCell: { width: `${100 / 7}%`, aspectRatio: 1.15, alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm },
  todayButton: { alignSelf: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
});

const themedStyles = { dark: createThemedStyles(palette), light: createThemedStyles(lightPalette) };
