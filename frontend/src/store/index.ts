import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  real_name: string;
  user_type: 'student' | 'parent' | 'teacher' | 'admin';
  avatar?: string;
}

interface LoadingState {
  global: boolean;
  courseList: boolean;
  practice: boolean;
  homework: boolean;
}

interface AppState {
  // User State
  user: User | null;
  setUser: (user: User | null) => void;
  clearUser: () => void;

  // Auth State
  isAuthenticated: boolean;
  setAuth: (auth: boolean) => void;

  // Loading State
  loading: LoadingState;
  setLoading: (key: keyof LoadingState | 'global', value: boolean) => void;
  resetLoading: () => void;

  // UI State
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Notification State
  notifications: Array<{
    id: string;
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
    timestamp: number;
  }>;
  addNotification: (notification: Omit<AppState['notifications'][0], 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const initialState: LoadingState = {
  global: false,
  courseList: false,
  practice: false,
  homework: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User State
      user: null,
      setUser: (user) => set({ user }, undefined, 'setUser'),
      clearUser: () => set({ user: null }, undefined, 'clearUser'),

      // Auth State
      isAuthenticated: false,
      setAuth: (isAuthenticated) => set({ isAuthenticated }, undefined, 'setAuth'),

      // Loading State
      loading: initialState,
      setLoading: (key, value) =>
        set((state) => ({
          loading: {
            ...state.loading,
            [key]: value,
          },
        })),
      resetLoading: () => set({ loading: initialState }, undefined, 'resetLoading'),

      // UI State
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }), undefined, 'toggleSidebar'),

      // Notification State
      notifications: [],
      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: Date.now().toString(),
              timestamp: Date.now(),
            },
            ...state.notifications,
          ],
        })),
      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'education-app-storage',
      partialize: (state) =>
        Object.fromEntries(
          Object.entries(state).filter(([key]) =>
            ['user', 'isAuthenticated'].includes(key)
          )
        ) as any,
    }
  )
);

// Selectors for common use
export const useUser = () => useAppStore((state) => state.user);
export const useIsAuthenticated = () => useAppStore((state) => state.isAuthenticated);
export const useLoading = () => useAppStore((state) => state.loading);
