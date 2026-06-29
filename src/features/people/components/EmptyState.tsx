import { useTranslation } from 'react-i18next'

export function EmptyState() {
  const { t } = useTranslation()
  return (
    <div className="empty-state">
      <div className="empty-state-title">{t('empty.noFilter')}</div>
      <p>{t('empty.noFilterHint')}</p>
    </div>
  )
}
