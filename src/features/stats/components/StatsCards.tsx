import { useTranslation } from 'react-i18next'
import { useStatusStats } from '@/features/people/hooks/useStatusStats'
import { statusColor } from '@/shared/utils/status'

export function StatsCards() {
  const { t } = useTranslation()
  const { data } = useStatusStats()
  const byStatus = data?.byStatus ?? []

  return (
    <div className="stats">
      <div className="stat stat--total">
        <div className="stat__value">{data ? data.total : '-'}</div>
        <div className="stat__label">{t('stats.total')}</div>
      </div>

      {byStatus.map(({ status, count }) => {
        const urgent = status.toLowerCase().includes('desaparecid')
        return (
          <div className={`stat ${urgent ? 'stat--urgent' : ''}`} key={status}>
            <div className="stat__value" style={{ color: statusColor(status) }}>
              {count}
            </div>
            <div className="stat__label">{status}</div>
            {urgent && <div className="stat__indicator" />}
          </div>
        )
      })}
    </div>
  )
}
