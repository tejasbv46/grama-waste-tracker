import { Ionicons } from '@expo/vector-icons';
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
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { signInWithEmail } from '@/services/authService';
import { isFirebaseConfigured, missingFirebaseEnvVars } from '@/services/firebase';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { createLoginSchema, LoginFormValues } from '@/utils/validation';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const language = useSettingsStore((s) => s.language);
  const toggleLanguage = useSettingsStore((s) => s.toggleLanguage);
  const setAuth = useAuthStore((s) => s.setAuth);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const schema = useMemo(() => createLoginSchema(language), [language]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    setLoading(true);
    try {
      const profile = await signInWithEmail(values, language);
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
          <View style={styles.topRow}>
            <View style={[styles.brandBadge, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="leaf" size={22} color={theme.colors.primary} />
            </View>
            <Pressable
              onPress={toggleLanguage}
              style={[
                styles.langToggle,
                { borderColor: theme.colors.border, backgroundColor: theme.colors.surface },
              ]}
            >
              <Text style={[styles.langToggleText, { color: theme.colors.textPrimary }]}>
                {language === 'en' ? 'ಕನ್ನಡ' : 'English'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.headerBlock}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {t(strings.appName, language)}
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              {t(strings.appSubtitle, language)}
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
            <InfoBanner title={t(strings.auth.signIn, language)} message={submitError} tone="danger" />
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
                  autoComplete="email"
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
                  autoComplete="password"
                  placeholder="••••••••"
                />
              )}
            />

            <Link href="/(auth)/forgot-password" asChild>
              <Pressable style={styles.forgotLink}>
                <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                  {t(strings.auth.forgotPassword, language)}
                </Text>
              </Pressable>
            </Link>

            <ActionButton
              label={t(strings.auth.signIn, language)}
              icon="log-in-outline"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              disabled={!isFirebaseConfigured}
            />
          </SurfaceCard>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
              {t(strings.auth.noAccount, language)}
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                  {t(strings.auth.signUp, language)}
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langToggle: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
  },
  langToggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  headerBlock: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  formCard: {
    gap: spacing.md,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    fontSize: 14,
  },
});
