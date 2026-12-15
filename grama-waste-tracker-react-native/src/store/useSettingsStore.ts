import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Language, ThemePreference } from '@/types/domain';

interface SettingsState {
  language: Language;
  themePreference: ThemePreference;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  setThemePreference: (themePreference: ThemePreference) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      language: 'en',
      themePreference: 'system',
      setLanguage: (language) => set({ language }),
      toggleLanguage: () => set({ language: get().language === 'en' ? 'kn' : 'en' }),
      setThemePreference: (themePreference) => set({ themePreference }),
    }),
    {
      name: 'grama-waste-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
