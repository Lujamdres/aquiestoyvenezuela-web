import { useTranslation } from 'react-i18next'
import { EmptyState as EmptyStateShell } from '@/shared/ui/EmptyState'

export function EmptyState() {
  const { t } = useTranslation()
  return (
    <EmptyStateShell title={t('empty.noFilter')}>
      <p>{t('empty.noFilterHint')}</p>
    </EmptyStateShell>
  )
}
