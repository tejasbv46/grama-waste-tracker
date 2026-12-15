import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';

export default function AuthLayout() {
  const theme = useTheme();
  const user = useAuthStore((state) => state.user);
  const authError = useAuthStore((state) => state.authError);

  if (authError) {
    return <Redirect href="/" />;
  }

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.canvas },
      }}
    />
  );
}
