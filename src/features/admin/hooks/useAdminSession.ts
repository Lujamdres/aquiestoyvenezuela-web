import { useEffect } from 'react'
import { getInitialAdmin, onAuthChange } from '../api/auth.api'
import { useAuthStore } from '../store/authStore'

/** Initializes admin state and subscribes to Supabase session changes. */
export function useAdminSession() {
  const setAdmin = useAuthStore((s) => s.setAdmin)
  useEffect(() => {
    let mounted = true
    void getInitialAdmin().then((value) => {
      if (mounted) setAdmin(value)
    })
    const unsubscribe = onAuthChange((value) => setAdmin(value))
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [setAdmin])
}
