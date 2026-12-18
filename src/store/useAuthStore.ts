import { create } from "zustand"
import { persist } from "zustand/middleware"
import { authApi } from "@/api/auth"
import type { User } from "@/api/auth"

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  setAuth: (user: User) => void
  clearAuth: () => void
  loadUser: () => Promise<void>
}

// One in-flight /auth/load-user at a time (App mount + route guards share it).
let loadUserPromise: Promise<void> | null = null

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      setAuth: (user) => set({ user, isAuthenticated: true, isLoading: false }),
      clearAuth: () =>
        set({ user: null, isAuthenticated: false, isLoading: false }),
      loadUser: () => {
        loadUserPromise ??= (async () => {
          try {
            const result = await authApi.loadUser()
            if (result.success && result.data) {
              set({
                user: result.data,
                isAuthenticated: true,
                isLoading: false,
              })
            } else {
              set({ user: null, isAuthenticated: false, isLoading: false })
            }
          } catch {
            set({ user: null, isAuthenticated: false, isLoading: false })
          } finally {
            loadUserPromise = null
          }
        })()
        return loadUserPromise
      },
    }),
    {
      name: "damra-auth", // Key used in localStorage
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

/**
 * Resolves the session for route guards (`beforeLoad`). The first call after a
 * page load verifies the cookie session with the API; later calls reuse the
 * store. Returns the signed-in user or null.
 */
export async function ensureSession(): Promise<User | null> {
  const state = useAuthStore.getState()
  if (state.isLoading) await state.loadUser()
  const { user, isAuthenticated } = useAuthStore.getState()
  return isAuthenticated ? user : null
}
