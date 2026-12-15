import { create } from 'zustand';
import { UserProfile } from '@/types/domain';

interface AuthState {
  user: UserProfile | null;
  initialized: boolean;
  authError: string | null;
  retrying: boolean;
  setAuth: (user: UserProfile | null) => void;
  setAuthError: (message: string | null) => void;
  setRetrying: (retrying: boolean) => void;
  setInitialized: (initialized: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  authError: null,
  retrying: false,
  setAuth: (user) => set({ user, initialized: true, authError: null, retrying: false }),
  setAuthError: (authError) =>
    set({
      user: null,
      initialized: true,
      authError,
      retrying: false,
    }),
  setRetrying: (retrying) => set({ retrying }),
  setInitialized: (initialized) => set({ initialized }),
}));
