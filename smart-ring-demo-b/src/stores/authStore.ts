// 鉴权 store — 持有当前用户与 token,刷新页面后从 me 接口恢复
import { create } from 'zustand';
import type { CurrentUser } from '@/services/types';
import { authService } from '@/services/auth/authService';

interface AuthState {
  user: CurrentUser | null;
  loading: boolean;
  initialized: boolean;
  loadMe: () => Promise<void>;
  login: (token: string, user: CurrentUser) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  loadMe: async () => {
    set({ loading: true });
    try {
      const u = await authService.me();
      set({ user: u, loading: false, initialized: true });
    } catch {
      set({ user: null, loading: false, initialized: true });
    }
  },
  login: (token, user) => {
    authService.setToken(token);
    set({ user });
  },
  logout: async () => {
    try {
      await authService.logout();
    } finally {
      authService.clearToken();
      set({ user: null });
    }
  },
}));
