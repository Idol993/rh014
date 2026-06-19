import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Role } from '@/types';
import { hasPermission } from '@/utils/formatters';
import { STORES } from '@/mock/data';

interface AuthState {
  user: User | null;
  login: (role: Role, storeId: string) => boolean;
  logout: () => void;
  switchStore: (storeId: string) => void;
  canAccess: (path: string) => boolean;
}

const AVATARS: Record<Role, string> = {
  waiter: '👩‍🍳',
  chef: '👨‍🍳',
  manager: '👩‍💼',
  director: '🧑‍💼',
};

const NAMES: Record<Role, string> = {
  waiter: '林雅琴',
  chef: '张德福',
  manager: '王思远',
  director: '刘振华',
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      login: (role, storeId) => {
        const store = STORES.find(s => s.id === storeId) || STORES[0];
        const user: User = {
          id: role.slice(0, 2) + '001',
          name: NAMES[role],
          role,
          avatar: AVATARS[role],
          storeId: store.id,
          storeName: store.name,
        };
        set({ user });
        return true;
      },
      logout: () => set({ user: null }),
      switchStore: (storeId) => {
        const { user } = get();
        if (!user) return;
        const store = STORES.find(s => s.id === storeId) || STORES[0];
        set({ user: { ...user, storeId: store.id, storeName: store.name } });
      },
      canAccess: (path) => {
        const { user } = get();
        if (!user) return path === '/login';
        return hasPermission(user.role, path);
      },
    }),
    { name: 'rh-saas-auth', storage: createJSONStorage(() => localStorage) }
  )
);
