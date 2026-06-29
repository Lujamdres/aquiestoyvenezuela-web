import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { isSupabaseConfigured } from '@/shared/lib/env'

export function SandboxBanner() {
  const { t } = useTranslation()

  useEffect(() => {
    if (isSupabaseConfigured) return
    document.body.style.paddingTop = '2.5rem'
    return () => {
      document.body.style.paddingTop = ''
    }
  }, [])

  if (isSupabaseConfigured) return null

  return <div className="sandbox-banner">🚀 {t('sandbox')}</div>
}
