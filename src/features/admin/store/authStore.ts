import { create } from 'zustand'

interface AuthState {
  isAdmin: boolean
  setAdmin: (value: boolean) => void
}

/** Admin session state. Login/logout logic lives in `admin/api/auth.api.ts`;
 *  this store only reflects whether an admin is authenticated. */
export const useAuthStore = create<AuthState>((set) => ({
  isAdmin: false,
  setAdmin: (value) => set({ isAdmin: value }),
}))
