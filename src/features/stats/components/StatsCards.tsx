import { useTranslation } from 'react-i18next'
import { useStatusStats } from '@/features/people/hooks/useStatusStats'
import { statusColor } from '@/shared/utils/status'
import { StatCard } from '@/shared/ui/StatCard'

export function StatsCards() {
  const { t } = useTranslation()
  const { data } = useStatusStats()
  const byStatus = data?.byStatus ?? []

  return (
    <div className="stats">
      <StatCard value={data ? data.total : '-'} label={t('stats.total')} className="stat--total" />

      {byStatus.map(({ status, count }) => {
        const urgent = status.toLowerCase().includes('desaparecid')
        return (
          <StatCard
            key={status}
            value={count}
            label={status}
            color={statusColor(status)}
            urgent={urgent}
          />
        )
      })}
    </div>
  )
}
