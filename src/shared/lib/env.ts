const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const SUPABASE_URL = url ?? ''
export const SUPABASE_ANON_KEY = anonKey ?? ''

/** WhatsApp phone for contact buttons (international format, no +). */
export const WHATSAPP_PHONE = import.meta.env.VITE_WHATSAPP_PHONE ?? '584242089153'

/**
 * Whether real Supabase credentials are present. If not, the app boots in
 * SANDBOX mode (demo data in localStorage), like the original site.
 */
export const isSupabaseConfigured = Boolean(
  url &&
    anonKey &&
    !url.includes('your-project') &&
    !url.includes('TU_PROYECTO') &&
    !anonKey.includes('your-supabase') &&
    !anonKey.includes('TU_LLAVE_ANON'),
)
