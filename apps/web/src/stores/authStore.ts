/**
 * Authentication store using Zustand
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, RegisterRequest } from '@attendance/shared';
import { authService } from '@/services/auth.service';
import { storage } from '@/utils/storage';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  login: (username: string, password: string) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  clearError: () => void;
}

// Custom storage adapter for cross-platform support
const customStorage = createJSONStorage(() => ({
  getItem: async (name: string) => {
    const value = await storage.getItem(name);
    return value;
  },
  setItem: async (name: string, value: string) => {
    await storage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    await storage.removeItem(name);
  },
}));

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      login: async (username: string, password: string) => {
        console.log('[AuthStore] Login attempt:', username);
        set({ loading: true, error: null });
        try {
          console.log('[AuthStore] Calling authService.login...');
          const response = await authService.login({ username, password });
          console.log('[AuthStore] Login successful:', response);
          set({
            user: response.user,
            token: response.access_token,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error: any) {
          console.error('[AuthStore] Login failed:', error);
          const errorMessage = error?.message || error?.detail || '登录失败';
          set({
            error: errorMessage,
            loading: false,
            isAuthenticated: false, // Important: set to false on error
            user: null,
            token: null,
          });
          throw error;
        }
      },

      register: async (data: RegisterRequest) => {
        set({ loading: true, error: null });
        try {
          const response = await authService.register(data);
          set({
            user: response.user,
            token: response.access_token,
            isAuthenticated: true,
            loading: false,
          });
        } catch (error: any) {
          const errorMessage = error?.message || error?.detail || '注册失败';
          set({
            error: errorMessage,
            loading: false,
            isAuthenticated: false,
            user: null,
            token: null,
          });
          throw error;
        }
      },

      logout: () => {
        authService.logout();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user: User) => {
        set({ user });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: customStorage,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

