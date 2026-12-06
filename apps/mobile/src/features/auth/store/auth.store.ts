import { create } from 'zustand'
import type { AuthUser } from '@/features/auth/types'

/** Auth state consumed by Expo Router guards, auth screens, and authenticated tabs. */
interface AuthState {
  /** Current session user, or `null` when signed out. */
  user: AuthUser | null
  /** Derived flag kept in sync with `user`. */
  isAuthenticated: boolean
  /** True until the initial session hydration settles. */
  isLoading: boolean
  /** Stores the signed-in user. */
  setUser: (user: AuthUser | null) => void
  /** Clears the user and authentication flag. */
  clearSession: () => void
  /** Updates the session hydration loading flag. */
  setLoading: (isLoading: boolean) => void
}

/**
 * In-memory Zustand auth store.
 *
 * Security note: This store is intentionally NOT persisted to AsyncStorage.
 * Better Auth (`@better-auth/expo`) owns the encrypted session cookie in
 * `expo-secure-store`, and `useAuthSession` rehydrates `user` on startup.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),

  clearSession: () => set({ user: null, isAuthenticated: false }),

  setLoading: (isLoading) => set({ isLoading }),
}))
