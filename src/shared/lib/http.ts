import axios from 'axios'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './env'

/**
 * Configured generic HTTP client, ready to use.
 *
 * Note: talking directly to `supabase-js` means this sees minimal use. It stays
 * available for external REST integrations or an Edge Function if reintroduced.
 */
export const http = axios.create({
  baseURL: SUPABASE_URL ? `${SUPABASE_URL}/functions/v1` : undefined,
  headers: SUPABASE_ANON_KEY
    ? {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      }
    : undefined,
})
