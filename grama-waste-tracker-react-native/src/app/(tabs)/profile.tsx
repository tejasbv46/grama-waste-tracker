import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton, SurfaceCard } from '@/components/ui';
import { strings, t } from '@/constants/i18n';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { logoutAccount } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { Language, ThemePreference } from '@/types/domain';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setAuth = useAuthStore((s) => s.setAuth);
  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const themePreference = useSettingsStore((s) => s.themePreference);
  const setThemePreference = useSettingsStore((s) => s.setThemePreference);

  const [locationStatus, setLocationStatus] = useState<string>('undetermined');
  const [cameraStatus, setCameraStatus] = useState<string>('undetermined');
  const [loggingOut, setLoggingOut] = useState(false);

  const refreshPermissions = useCallback(() => {
    Location.getForegroundPermissionsAsync()
      .then((res) => setLocationStatus(res.status))
      .catch(() => undefined);
    ImagePicker.getCameraPermissionsAsync()
      .then((res) => setCameraStatus(res.status))
      .catch(() => undefined);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshPermissions();
    }, [refreshPermissions])
  );

  useEffect(() => {
    refreshPermissions();
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshPermissions();
      }
    });
    return () => subscription.remove();
  }, [refreshPermissions]);

  const formatPermission = (status: string): string => {
    if (status === 'granted') return t(strings.profile.granted, language);
    if (status === 'denied') return t(strings.profile.denied, language);
    return t(strings.profile.undetermined, language);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutAccount();
      setAuth(null);
      router.replace('/(auth)/login');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.canvas }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: theme.colors.textPrimary }]}>
        {t(strings.profile.title, language)}
      </Text>

      <SurfaceCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.profile.accountSection, language)}
        </Text>
        <Text style={[styles.accountName, { color: theme.colors.textPrimary }]}>
          {user?.displayName || '—'}
        </Text>
        <Text style={[styles.accountMeta, { color: theme.colors.textSecondary }]}>
          {user ? `${user.email} · ${t(strings.roles[user.role], language)}` : ''}
        </Text>
        {user?.phone ? (
          <Text style={[styles.accountMeta, { color: theme.colors.textMuted }]}>{user.phone}</Text>
        ) : null}
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.profile.preferencesSection, language)}
        </Text>

        <View style={styles.prefGroup}>
          <Text style={[styles.prefLabel, { color: theme.colors.textSecondary }]}>
            {t(strings.profile.language, language)}
          </Text>
          <View style={styles.segmentRow}>
            {(['en', 'kn'] as Language[]).map((langOption) => {
              const selected = language === langOption;
              return (
                <Pressable
                  key={langOption}
                  onPress={() => setLanguage(langOption)}
                  style={[
                    styles.segmentButton,
                    {
                      backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceSubtle,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: selected ? theme.colors.primaryOn : theme.colors.textPrimary },
                    ]}
                  >
                    {langOption === 'en' ? 'English' : 'ಕನ್ನಡ'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.prefGroup}>
          <Text style={[styles.prefLabel, { color: theme.colors.textSecondary }]}>
            {t(strings.profile.theme, language)}
          </Text>
          <View style={styles.segmentRow}>
            {(
              [
                { key: 'system', label: t(strings.profile.themeSystem, language) },
                { key: 'light', label: t(strings.profile.themeLight, language) },
                { key: 'dark', label: t(strings.profile.themeDark, language) },
              ] as { key: ThemePreference; label: string }[]
            ).map((option) => {
              const selected = themePreference === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => setThemePreference(option.key)}
                  style={[
                    styles.segmentButton,
                    {
                      backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceSubtle,
                      borderColor: selected ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: selected ? theme.colors.primaryOn : theme.colors.textPrimary },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SurfaceCard>

      <SurfaceCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {t(strings.profile.permissionsSection, language)}
        </Text>
        <View style={styles.permRow}>
          <Text style={[styles.permLabel, { color: theme.colors.textSecondary }]}>
            {t(strings.profile.locationPermission, language)}
          </Text>
          <Text style={[styles.permValue, { color: theme.colors.textPrimary }]}>
            {formatPermission(locationStatus)}
          </Text>
        </View>
        <View style={styles.permRow}>
          <Text style={[styles.permLabel, { color: theme.colors.textSecondary }]}>
            {t(strings.profile.cameraPermission, language)}
          </Text>
          <Text style={[styles.permValue, { color: theme.colors.textPrimary }]}>
            {formatPermission(cameraStatus)}
          </Text>
        </View>
        <ActionButton
          label={t(strings.profile.openSettings, language)}
          icon="settings-outline"
          variant="outline"
          onPress={() => void Linking.openSettings()}
        />
      </SurfaceCard>

      <ActionButton
        label={t(strings.auth.logout, language)}
        icon="log-out-outline"
        variant="danger"
        loading={loggingOut}
        onPress={() => void handleLogout()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  heading: { fontSize: 22, fontWeight: '700' },
  card: { gap: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  accountName: { fontSize: 18, fontWeight: '700' },
  accountMeta: { fontSize: 13 },
  prefGroup: { gap: 8 },
  prefLabel: { fontSize: 13, fontWeight: '600' },
  segmentRow: { flexDirection: 'row', gap: spacing.sm },
  segmentButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontSize: 13, fontWeight: '600' },
  permRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  permLabel: { fontSize: 13 },
  permValue: { fontSize: 13, fontWeight: '600' },
});
