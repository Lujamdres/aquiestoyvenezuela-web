import { isSupabaseConfigured } from '@/shared/lib/env'
import { supabase } from '@/shared/lib/supabase'

/** Sandbox-mode credentials (local demo only). */
export const DEMO_EMAIL = 'admin@example.com'
export const DEMO_PASSWORD = 'change-me'
const DEMO_KEY = 'admin_session_demo'

export async function login(email: string, password: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return
  }
  if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
    sessionStorage.setItem(DEMO_KEY, 'active')
    return
  }
  throw new Error('bad-credentials')
}

export async function logout(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return
  }
  sessionStorage.removeItem(DEMO_KEY)
}

export async function getInitialAdmin(): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession()
    return Boolean(data.session)
  }
  return sessionStorage.getItem(DEMO_KEY) === 'active'
}

/** Subscribes to Supabase session changes. No events in sandbox mode. */
export function onAuthChange(callback: (isAdmin: boolean) => void): () => void {
  if (isSupabaseConfigured && supabase) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      callback(Boolean(session)),
    )
    return () => data.subscription.unsubscribe()
  }
  return () => {}
}
