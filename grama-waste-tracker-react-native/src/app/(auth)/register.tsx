import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, FormField, InfoBanner, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { registerAccount } from '@/services/authService';
import { isFirebaseConfigured, missingFirebaseEnvVars } from '@/services/firebase';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { createRegisterSchema, RegisterFormValues } from '@/utils/validation';

export default function RegisterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const language = useSettingsStore((s) => s.language);
  const setAuth = useAuthStore((s) => s.setAuth);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const schema = useMemo(() => createRegisterSchema(language), [language]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      phone: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    setLoading(true);
    try {
      const profile = await registerAccount(values, language);
      setAuth(profile);
      router.replace('/(tabs)');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : t(strings.common.errorGeneric, language));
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
              {t(strings.auth.signUp, language)}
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

          {submitError ? (
            <InfoBanner title={t(strings.auth.signUp, language)} message={submitError} tone="danger" />
          ) : null}

          <SurfaceCard style={styles.formCard}>
            <Controller
              control={control}
              name="displayName"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label={t(strings.auth.fullName, language)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.displayName?.message}
                  placeholder={t(strings.auth.fullNamePlaceholder, language)}
                />
              )}
            />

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

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label={t(strings.auth.password, language)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  secureTextEntry
                  placeholder="••••••••"
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label={t(strings.auth.phoneOptional, language)}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.phone?.message}
                  keyboardType="phone-pad"
                  placeholder="+91 98765 43210"
                />
              )}
            />

            <InfoBanner
              title={t(strings.roles.citizen, language)}
              message={t(strings.auth.citizenRegistrationNotice, language)}
              tone="info"
            />

            <ActionButton
              label={t(strings.auth.signUp, language)}
              icon="person-add-outline"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              disabled={!isFirebaseConfigured}
            />
          </SurfaceCard>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
              {t(strings.auth.haveAccount, language)}
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable hitSlop={8}>
                <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                  {t(strings.auth.signIn, language)}
                </Text>
              </Pressable>
            </Link>
          </View>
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: { fontSize: 14 },
  linkText: { fontSize: 14, fontWeight: '600' },
});
