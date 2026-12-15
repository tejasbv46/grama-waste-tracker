import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, FormField, InfoBanner, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { requestPasswordReset } from '@/services/authService';
import { isFirebaseConfigured, missingFirebaseEnvVars } from '@/services/firebase';
import { useSettingsStore } from '@/store/useSettingsStore';
import { createForgotPasswordSchema, ForgotPasswordFormValues } from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const language = useSettingsStore((s) => s.language);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const schema = useMemo(() => createForgotPasswordSchema(language), [language]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setErrorMessage(null);
    setSent(false);
    setLoading(true);
    try {
      await requestPasswordReset(values.email, language);
      setSent(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : t(strings.common.errorGeneric, language)
      );
    } finally {
      setLoading(false);
    }
  };

  const missingConfigMessage = `${t(strings.auth.firebaseMissingBodyPrefix, language)} ${missingFirebaseEnvVars.join(', ')}`;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.canvas }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.headerBlock}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {t(strings.auth.resetPassword, language)}
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              {t(strings.appName, language)}
            </Text>
          </View>

          {!isFirebaseConfigured ? (
            <InfoBanner
              title={t(strings.auth.firebaseMissingTitle, language)}
              message={missingConfigMessage}
              tone="warning"
            />
          ) : null}

          {sent ? (
            <InfoBanner
              title={t(strings.auth.resetPassword, language)}
              message={t(strings.auth.resetSent, language)}
              tone="success"
            />
          ) : null}

          {errorMessage ? (
            <InfoBanner
              title={t(strings.auth.resetPassword, language)}
              message={errorMessage}
              tone="danger"
            />
          ) : null}

          <SurfaceCard style={styles.formCard}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label={t(strings.auth.email, language)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder={t(strings.auth.emailPlaceholder, language)}
                />
              )}
            />

            <ActionButton
              label={t(strings.auth.resetPassword, language)}
              icon="mail-outline"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              disabled={!isFirebaseConfigured}
            />
          </SurfaceCard>

          <Link href="/(auth)/login" asChild>
            <Pressable style={styles.backLink}>
              <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                {t(strings.auth.backToLogin, language)}
              </Text>
            </Pressable>
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: spacing.xl,
    gap: spacing.lg,
    justifyContent: 'center',
  },
  headerBlock: { gap: 4 },
  title: { fontSize: 26, fontWeight: '700' },
  subtitle: { fontSize: 14 },
  formCard: { gap: spacing.md },
  backLink: { alignSelf: 'center', paddingVertical: spacing.sm },
  linkText: { fontSize: 14, fontWeight: '600' },
});
