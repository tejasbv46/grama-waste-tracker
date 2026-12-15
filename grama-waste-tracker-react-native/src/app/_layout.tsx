import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { strings, t } from '@/constants/i18n';
import { useTheme } from '@/hooks/useTheme';
import { subscribeToAuth } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());
  const setAuth = useAuthStore((state) => state.setAuth);
  const setAuthError = useAuthStore((state) => state.setAuthError);
  const language = useSettingsStore((state) => state.language);
  const theme = useTheme();

  useEffect(() => {
    const unsubscribe = subscribeToAuth(
      (profile) => {
        setAuth(profile);
      },
      (errorMessage) => {
        setAuthError(errorMessage);
      },
      () => useSettingsStore.getState().language
    );
    return unsubscribe;
  }, [setAuth, setAuthError]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={theme.isDark ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: theme.colors.surface },
              headerTintColor: theme.colors.textPrimary,
              headerShadowVisible: false,
              contentStyle: { backgroundColor: theme.colors.canvas },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="collection/[id]"
              options={{ title: t(strings.headers.taskDetails, language) }}
            />
            <Stack.Screen
              name="guide"
              options={{ title: t(strings.headers.wasteGuide, language) }}
            />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
