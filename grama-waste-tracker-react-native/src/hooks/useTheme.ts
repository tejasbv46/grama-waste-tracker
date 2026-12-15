import { useColorScheme } from 'react-native';
import { AppTheme, darkTheme, lightTheme } from '@/constants/theme';
import { useSettingsStore } from '@/store/useSettingsStore';

export function useTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const preference = useSettingsStore((state) => state.themePreference);

  if (preference === 'dark') return darkTheme;
  if (preference === 'light') return lightTheme;
  return systemScheme === 'dark' ? darkTheme : lightTheme;
}
