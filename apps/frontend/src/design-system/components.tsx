import { useState } from 'react';
import type { ComponentProps, ComponentType, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput as NativeTextInput,
  View,
} from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';
import { CheckCircle, Eye, EyeSlash, Info, Warning, WarningCircle } from 'phosphor-react-native';
import { colors, radius, sizes, spacing, typography } from './tokens';
export { GoogleBrandIcon } from './google-brand-icon';

type IconProps = {
  size?: number;
  color?: string;
  decorative?: boolean;
  accessibilityLabel?: string;
};
export function Icon({
  icon: IconComponent,
  decorative = false,
  accessibilityLabel,
  ...props
}: IconProps & { icon: ComponentType<IconProps> }) {
  return (
    <View accessible={!decorative} accessibilityLabel={decorative ? undefined : accessibilityLabel}>
      <IconComponent {...props} />
    </View>
  );
}
export function AppText({
  children,
  variant = 'body',
  color = colors.textPrimary,
  accessibilityRole,
  style,
}: {
  children: ReactNode;
  variant?: keyof typeof typography;
  color?: string;
  accessibilityRole?: 'header';
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text accessibilityRole={accessibilityRole} style={[typography[variant], { color }, style]}>
      {children}
    </Text>
  );
}
export function Surface({
  children,
  tone = 'default',
}: {
  children: ReactNode;
  tone?: 'default' | 'green' | 'outlined' | 'elevated';
}) {
  return (
    <View
      style={[
        styles.surface,
        tone === 'green' && styles.green,
        tone === 'outlined' && styles.outlined,
        tone === 'elevated' && styles.elevated,
      ]}
    >
      {children}
    </View>
  );
}
export function Divider() {
  return <View accessibilityRole="none" style={styles.divider} />;
}
export function Button({
  children,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leadingIcon: LeadingIcon,
}: {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive';
  loading?: boolean;
  disabled?: boolean;
  leadingIcon?: ComponentType<IconProps>;
}) {
  const foregroundColor =
    variant === 'primary' || variant === 'destructive' ? colors.background : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        variant === 'tertiary' && styles.tertiary,
        variant === 'destructive' && styles.destructive,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor} accessibilityLabel="Đang xử lý" />
      ) : (
        <View style={styles.buttonContent}>
          {LeadingIcon ? <LeadingIcon size={sizes.iconMd} color={foregroundColor} /> : null}
          <AppText variant="button" color={foregroundColor}>
            {children}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
export function IconButton({
  icon: IconComponent,
  accessibilityLabel,
  onPress,
}: {
  icon: ComponentType<IconProps>;
  accessibilityLabel: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.iconButton}
    >
      <IconComponent size={sizes.iconLg} color={colors.textPrimary} />
    </Pressable>
  );
}
export function TextInput({
  label,
  error,
  leadingIcon: LeadingIcon,
  secureTextEntry = false,
  ...props
}: {
  label: string;
  error?: string;
  leadingIcon?: ComponentType<IconProps>;
} & ComponentProps<typeof NativeTextInput>) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View style={[styles.input, isFocused && styles.inputFocused, error && styles.inputError]}>
        {LeadingIcon ? <LeadingIcon size={sizes.iconMd} color={colors.textSecondary} /> : null}
        <NativeTextInput
          accessibilityLabel={label}
          accessibilityHint={error}
          {...props}
          onFocus={(event) => {
            setIsFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            props.onBlur?.(event);
          }}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          style={styles.inputControl}
          placeholderTextColor={colors.textDisabled}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onPress={() => setIsPasswordVisible((currentValue) => !currentValue)}
            style={styles.inputAction}
          >
            {isPasswordVisible ? (
              <EyeSlash size={sizes.iconMd} color={colors.textSecondary} />
            ) : (
              <Eye size={sizes.iconMd} color={colors.textSecondary} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite">
          <AppText color={colors.error}>{error}</AppText>
        </View>
      ) : null}
    </View>
  );
}
export function LoadingState({ label = 'Đang tải nội dung' }: { label?: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.state}>
      <ActivityIndicator color={colors.primary} />
      <AppText>{label}</AppText>
    </View>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.state}>
      <Info size={40} color={colors.primary} />
      <AppText variant="heading2" accessibilityRole="header">
        {title}
      </AppText>
      <AppText color={colors.textSecondary}>{description}</AppText>
      {action}
    </View>
  );
}
export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.state}>
      <Warning size={40} color={colors.error} />
      <AppText variant="heading2" accessibilityRole="header">
        Có lỗi xảy ra
      </AppText>
      <AppText color={colors.textSecondary}>Bạn có thể thử lại sau.</AppText>
      <Button variant="secondary" onPress={onRetry}>
        Thử lại
      </Button>
    </View>
  );
}
export function InlineMessage({
  tone,
  children,
}: {
  tone: 'info' | 'success' | 'warning' | 'error';
  children: ReactNode;
}) {
  const IconComponent =
    tone === 'error'
      ? Warning
      : tone === 'warning'
        ? WarningCircle
        : tone === 'success'
          ? CheckCircle
          : Info;
  return (
    <View style={[styles.inline, { borderColor: tone === 'error' ? colors.error : colors.border }]}>
      <IconComponent size={sizes.iconMd} color={tone === 'error' ? colors.error : colors.primary} />
      <AppText>{children}</AppText>
    </View>
  );
}
export function Card({
  children,
  tone = 'default',
}: {
  children: ReactNode;
  tone?: 'default' | 'green' | 'outlined';
}) {
  return (
    <Surface tone={tone === 'green' ? 'green' : tone === 'outlined' ? 'outlined' : 'elevated'}>
      <View style={{ gap: spacing[2] }}>{children}</View>
    </Surface>
  );
}
export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <View style={styles.badge}>
      <AppText variant="label" color={colors.textPrimary}>
        {children}
      </AppText>
    </View>
  );
}
export function ProgressIndicator({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ gap: spacing[2] }}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressValue, { width: `${Math.min(100, Math.max(0, value))}%` }]} />
      </View>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
export function Avatar({
  label,
  size = sizes.avatarMd,
  sourceUri,
}: {
  label: string;
  size?: number;
  sourceUri?: string;
}) {
  return (
    <View
      accessibilityLabel={`Ảnh đại diện ${label}`}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      {sourceUri ? (
        <Image
          source={{ uri: sourceUri }}
          accessibilityLabel={`Ảnh đại diện ${label}`}
          style={styles.avatarImage}
        />
      ) : (
        <AppText variant="heading3" color={colors.primary}>
          {label.slice(0, 1).toUpperCase()}
        </AppText>
      )}
    </View>
  );
}
export function ScreenContainer({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}
export function ContentContainer({ children }: { children: ReactNode }) {
  return <View style={styles.content}>{children}</View>;
}
export function Stack({ children, gap = spacing[4] }: { children: ReactNode; gap?: number }) {
  return <View style={{ gap }}>{children}</View>;
}
export function Row({ children, gap = spacing[3] }: { children: ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap }}>{children}</View>;
}

export function PageHeader({
  title,
  description,
  action,
  align = 'start',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
}) {
  const isCentered = align === 'center';

  return (
    <View style={styles.pageHeader}>
      <View style={[styles.pageHeaderRow, isCentered && styles.pageHeaderCentered]}>
        <View style={styles.pageHeaderCopy}>
          <AppText
            variant="heading1"
            accessibilityRole="header"
            color={isCentered ? colors.primaryPressed : colors.textPrimary}
            style={isCentered ? styles.textCentered : undefined}
          >
            {title}
          </AppText>
          {description ? (
            <AppText
              color={colors.textSecondary}
              style={isCentered ? styles.textCentered : undefined}
            >
              {description}
            </AppText>
          ) : null}
        </View>
        {action}
      </View>
    </View>
  );
}
export function SelectField({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value?: string;
  options: string[];
  onSelect?: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.selectOptions}>
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${option}`}
            onPress={() => onSelect?.(option)}
            style={[styles.selectOption, value === option && styles.selectedOption]}
          >
            <AppText>{option}</AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Checkbox({
  label,
  isChecked,
  onChange,
}: {
  label: string;
  isChecked: boolean;
  onChange?: (isChecked: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      onPress={() => onChange?.(!isChecked)}
      style={styles.choice}
    >
      <View style={[styles.choiceBox, isChecked && styles.choiceBoxChecked]}>
        {isChecked && <AppText color={colors.background}>✓</AppText>}
      </View>
      <AppText>{label}</AppText>
    </Pressable>
  );
}
export function Radio({
  label,
  isSelected,
  onSelect,
}: {
  label: string;
  isSelected: boolean;
  onSelect?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: isSelected }}
      onPress={onSelect}
      style={styles.choice}
    >
      <View style={[styles.radio, isSelected && styles.radioSelected]} />
      <AppText>{label}</AppText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  surface: { backgroundColor: colors.background, borderRadius: radius.xl, padding: spacing[4] },
  green: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  outlined: { borderWidth: 1, borderColor: colors.border },
  elevated: {
    shadowColor: colors.textPrimary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  divider: { height: 1, backgroundColor: colors.border },
  button: {
    minHeight: sizes.control,
    minWidth: sizes.touchMin,
    paddingHorizontal: spacing[5],
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  secondary: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  tertiary: { backgroundColor: 'transparent' },
  destructive: { backgroundColor: colors.error },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  iconButton: {
    width: sizes.control,
    height: sizes.control,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  input: {
    minHeight: sizes.control,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingLeft: spacing[4],
    backgroundColor: colors.background,
  },
  inputControl: {
    minWidth: 0,
    flex: 1,
    minHeight: sizes.control,
    paddingHorizontal: spacing[3],
    color: colors.textPrimary,
    ...typography.body,
  },
  inputAction: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputError: { borderColor: colors.error },
  inputFocused: { borderColor: colors.primary, borderWidth: 2 },
  field: { gap: spacing[2] },
  selectOptions: { gap: spacing[2] },
  selectOption: {
    minHeight: sizes.control,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
  },
  selectedOption: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  choice: {
    minHeight: sizes.touchMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  choiceBox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceBoxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  radio: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.full,
  },
  radioSelected: { borderWidth: 7, borderColor: colors.primary },
  state: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
    padding: spacing[8],
    minHeight: 220,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    padding: spacing[3],
    borderWidth: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceGreen,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
  },
  progressTrack: {
    height: spacing[2],
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
  },
  progressValue: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.primarySoft,
  },
  avatarImage: { width: '100%', height: '100%' },
  pageHeader: { gap: spacing[2] },
  pageHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  pageHeaderCentered: { justifyContent: 'center' },
  pageHeaderCopy: { flex: 1, gap: spacing[1] },
  textCentered: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    width: 'auto',
    maxWidth: sizes.desktopContent,
    alignSelf: 'stretch',
    boxSizing: 'border-box',
    paddingTop: spacing[4],
    gap: spacing[4],
  },
});
