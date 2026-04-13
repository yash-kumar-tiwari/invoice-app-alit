import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants';

export const useUIStore = create((set) => ({
  theme: 'light',
  isDarkMode: false,

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    }
    set({ theme, isDarkMode: theme === 'dark' });
  },

  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
      }
      return { theme: newTheme, isDarkMode: newTheme === 'dark' };
    });
  },

  snackbar: null,

  showSnackbar: (message, severity) => {
    set({ snackbar: { message, severity, key: Date.now() } });
  },

  hideSnackbar: () => set({ snackbar: null }),

  sidebarOpen: true,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  globalLoading: false,

  setGlobalLoading: (loading) => set({ globalLoading: loading }),
}));
