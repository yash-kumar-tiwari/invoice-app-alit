import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/constants';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: false,

      setUser: (user) => set({ user }),

      setToken: (token, remember = false) => {
        if (typeof window !== 'undefined') {
          if (token) {
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem(STORAGE_KEYS.TOKEN, token);
          } else {
            localStorage.removeItem(STORAGE_KEYS.TOKEN);
            sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
          }
        }
        set({ token, isAuthenticated: !!token });
      },

      login: (user, token, remember = false) => {
        if (typeof window !== 'undefined') {
          const storage = remember ? localStorage : sessionStorage;
          storage.setItem(STORAGE_KEYS.TOKEN, token);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        }
        set({ user, token, isAuthenticated: true, isLoading: false });
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(STORAGE_KEYS.TOKEN);
          sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER);
        }
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      },

      setInitialized: () => set({ isInitialized: true }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
