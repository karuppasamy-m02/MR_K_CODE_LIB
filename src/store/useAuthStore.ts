// =========================================================================
// Auth Store (Zustand)
// Single-user prototype authentication with seed admin (mani@admin.com)
// =========================================================================

import { create } from 'zustand';
import { UserProfile } from '../types';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const STORAGE_KEY = 'codevault_auth_user';

export const useAuthStore = create<AuthState>((set) => {
  // Check if previously logged in
  const cached = localStorage.getItem(STORAGE_KEY);
  let initialUser: UserProfile | null = null;
  if (cached) {
    try {
      initialUser = JSON.parse(cached);
    } catch (e) {
      initialUser = null;
    }
  }

  // If no user exists, default initialize with demo admin session so user can immediately test all features
  if (!initialUser) {
    initialUser = {
      id: 'usr_admin_seed',
      email: 'mani@admin.com',
      name: 'Mani (Admin)',
      role: 'admin',
      createdAt: new Date().toISOString(),
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialUser));
  }

  return {
    user: initialUser,
    isAuthenticated: !!initialUser,
    isAdmin: initialUser?.role === 'admin',

    login: async (email, pass) => {
      // Validate credentials against development seed
      if (email.toLowerCase() === 'mani@admin.com') {
        if (pass === 'Mani@admin' || pass === 'admin') {
          const user: UserProfile = {
            id: 'usr_admin_seed',
            email: 'mani@admin.com',
            name: 'Mani (Admin)',
            role: 'admin',
            createdAt: new Date().toISOString(),
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
          set({ user, isAuthenticated: true, isAdmin: true });
          return { success: true };
        } else {
          return { success: false, error: 'Invalid password. (Hint: Mani@admin)' };
        }
      }

      // Allow any non-admin email signup/login for testing
      if (email.includes('@') && pass.length >= 4) {
        const user: UserProfile = {
          id: `usr_${Date.now()}`,
          email,
          name: email.split('@')[0],
          role: 'user',
          createdAt: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        set({ user, isAuthenticated: true, isAdmin: false });
        return { success: true };
      }

      return { success: false, error: 'Invalid credentials. Password must be at least 4 characters.' };
    },

    signup: async (name, email, pass) => {
      if (!name || !email.includes('@') || pass.length < 4) {
        return { success: false, error: 'Please enter a valid name, email, and password (min 4 characters).' };
      }
      const user: UserProfile = {
        id: `usr_${Date.now()}`,
        email,
        name,
        role: email.toLowerCase() === 'mani@admin.com' ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      set({ user, isAuthenticated: true, isAdmin: user.role === 'admin' });
      return { success: true };
    },

    logout: () => {
      localStorage.removeItem(STORAGE_KEY);
      set({ user: null, isAuthenticated: false, isAdmin: false });
    },

    updateProfile: (updates) => {
      set((state) => {
        if (!state.user) return state;
        const updated = { ...state.user, ...updates };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return { user: updated };
      });
    },
  };
});
