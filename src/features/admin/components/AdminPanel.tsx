import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'
import { logout } from '../api/auth.api'
import { AdminDashboard } from './AdminDashboard'
import { PeopleTable } from './PeopleTable'
import { CsvImport } from './CsvImport'
import { Button } from '@/shared/ui/Button'

export function AdminPanel() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setAdmin = useAuthStore((s) => s.setAdmin)
  const qc = useQueryClient()

  const onLogout = async () => {
    await logout()
    setAdmin(false)
    toast.success(t('toast.logoutSuccess'))
    void qc.invalidateQueries({ queryKey: ['people'] })
    void qc.invalidateQueries({ queryKey: ['statusStats'] })
    navigate('/')
  }

  return (
    <div className="admin">
      <div className="admin__header">
        <h3 className="admin__title">{t('admin.title')}</h3>
        <Button variant="secondary" size="sm" onClick={() => void onLogout()}>
          {t('admin.logout')}
        </Button>
      </div>
      <div className="admin__body">
        <AdminDashboard />
        <CsvImport />
        <PeopleTable />
      </div>
    </div>
  )
}
