import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/features/admin/store/authStore'
import { useModalStore } from '@/app/modalStore'
import { AdminPanel } from '@/features/admin/components/AdminPanel'

export function AdminPage() {
  const { t } = useTranslation()
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const openLogin = useModalStore((s) => s.openLogin)

  useEffect(() => {
    if (!isAdmin) openLogin()
  }, [isAdmin, openLogin])

  if (!isAdmin) {
    return (
      <div className="empty-state">
        <div className="empty-state-title">{t('admin.login')}</div>
        <p>Inicia sesión para acceder al panel administrativo.</p>
        <button
          type="button"
          className="btn btn--primary"
          style={{ marginTop: '1rem' }}
          onClick={openLogin}
        >
          {t('login.submit')}
        </button>
      </div>
    )
  }

  return <AdminPanel />
}
