import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, InfoBanner, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { logoutAccount, reloadCurrentUserProfile } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function IndexGate() {
  const theme = useTheme();
  const language = useSettingsStore((state) => state.language);
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);
  const authError = useAuthStore((state) => state.authError);
  const retrying = useAuthStore((state) => state.retrying);
  const setAuth = useAuthStore((state) => state.setAuth);
  const setAuthError = useAuthStore((state) => state.setAuthError);
  const setRetrying = useAuthStore((state) => state.setRetrying);

  const handleRetryProfile = async () => {
    setRetrying(true);
    try {
      const profile = await reloadCurrentUserProfile(language);
      setAuth(profile);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : t(strings.common.errorGeneric, language)
      );
    }
  };

  const handleSignOut = async () => {
    setRetrying(true);
    try {
      await logoutAccount();
      setAuth(null);
    } catch {
      setAuth(null);
    }
  };

  if (!initialized) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.canvas }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (authError) {
    return (
      <SafeAreaView style={[styles.errorContainer, { backgroundColor: theme.colors.canvas }]}>
        <SurfaceCard style={styles.errorCard}>
          <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
            {t(strings.auth.profileLoadFailedTitle, language)}
          </Text>
          <Text style={[styles.errorBody, { color: theme.colors.textSecondary }]}>
            {t(strings.auth.profileLoadFailedBody, language)}
          </Text>
          <InfoBanner
            title={t(strings.dashboard.realtimeSync, language)}
            message={authError}
            tone="danger"
          />
          <ActionButton
            label={t(strings.common.retry, language)}
            icon="refresh-outline"
            loading={retrying}
            onPress={() => void handleRetryProfile()}
          />
          <ActionButton
            label={t(strings.auth.logout, language)}
            icon="log-out-outline"
            variant="outline"
            disabled={retrying}
            onPress={() => void handleSignOut()}
          />
        </SurfaceCard>
      </SafeAreaView>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  errorCard: {
    gap: spacing.md,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  errorBody: {
    fontSize: 14,
    lineHeight: 20,
  },
});
