import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/features/admin/store/authStore'
import { useModalStore } from '@/app/modalStore'
import { AdminPanel } from '@/features/admin/components/AdminPanel'
import { Button } from '@/shared/ui/Button'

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
        <Button variant="primary" style={{ marginTop: '1rem' }} onClick={openLogin}>
          {t('login.submit')}
        </Button>
      </div>
    )
  }

  return <AdminPanel />
}
