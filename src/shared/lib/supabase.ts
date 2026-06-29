import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './env'

/**
 * Supabase client. `null` when no credentials are configured (the app falls
 * back to sandbox mode). Use `getSupabase()` when you need a guaranteed client.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

export function getSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured (sandbox mode active).')
  }
  return supabase
}
