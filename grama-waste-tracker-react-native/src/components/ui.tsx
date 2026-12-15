import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { getStatusPalette, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { CollectionStatus } from '@/types/domain';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function SurfaceCard({ children, style }: CardProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const theme = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'danger'
        ? theme.colors.danger
        : variant === 'secondary'
          ? theme.colors.primarySoft
          : 'transparent';

  const textColor =
    variant === 'primary'
      ? theme.colors.primaryOn
      : variant === 'danger'
        ? '#FFFFFF'
        : variant === 'secondary'
          ? theme.colors.primary
          : theme.colors.textPrimary;

  const borderColor = variant === 'outline' ? theme.colors.border : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' ? 1 : 0,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
          <Text style={[styles.buttonLabel, { color: textColor }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export function FormField({ label, error, style, ...rest }: FieldProps) {
  const theme = useTheme();
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <TextInput
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: error ? theme.colors.danger : theme.colors.border,
            color: theme.colors.textPrimary,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={[styles.fieldError, { color: theme.colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

export function StatusIndicator({
  status,
  label,
}: {
  status: CollectionStatus;
  label: string;
}) {
  const theme = useTheme();
  const palette = getStatusPalette(status, theme);

  return (
    <View style={[styles.statusRow, { backgroundColor: palette.bg }]}>
      <Ionicons name={palette.icon} size={14} color={palette.color} />
      <Text style={[styles.statusLabel, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

export function InfoBanner({
  title,
  message,
  tone = 'warning',
}: {
  title: string;
  message: string;
  tone?: 'warning' | 'danger' | 'success' | 'info';
}) {
  const theme = useTheme();
  const toneMap = {
    warning: { bg: theme.colors.warningSoft, fg: theme.colors.warning, icon: 'alert-circle-outline' as const },
    danger: { bg: theme.colors.dangerSoft, fg: theme.colors.danger, icon: 'warning-outline' as const },
    success: { bg: theme.colors.successSoft, fg: theme.colors.success, icon: 'checkmark-circle-outline' as const },
    info: { bg: theme.colors.infoSoft, fg: theme.colors.info, icon: 'information-circle-outline' as const },
  }[tone];

  return (
    <View style={[styles.banner, { backgroundColor: toneMap.bg }]}>
      <Ionicons name={toneMap.icon} size={20} color={toneMap.fg} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.bannerTitle, { color: toneMap.fg }]}>{title}</Text>
        <Text style={[styles.bannerBody, { color: theme.colors.textPrimary }]}>{message}</Text>
      </View>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}) {
  const theme = useTheme();
  return (
    <SurfaceCard style={styles.emptyCard}>
      <View style={[styles.emptyIconWrap, { backgroundColor: theme.colors.surfaceSubtle }]}>
        <Ionicons name={icon} size={28} color={theme.colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: theme.colors.textSecondary }]}>{body}</Text>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 15,
  },
  fieldError: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  banner: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  bannerBody: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
