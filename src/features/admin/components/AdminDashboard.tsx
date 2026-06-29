import Chart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { useTranslation } from 'react-i18next'
import { useStatusStats } from '@/features/people/hooks/useStatusStats'
import { useAdminPeople } from '../hooks/useAdminPeople'

export function AdminDashboard() {
  const { t } = useTranslation()
  const { data: stats } = useStatusStats()
  const { data: people = [] } = useAdminPeople()

  const byStatus = stats?.byStatus ?? []
  const donutSeries = byStatus.map((s) => s.count)
  const donutOptions: ApexOptions = {
    labels: byStatus.map((s) => s.status),
    colors: ['#dc2626', '#059669', '#2563eb', '#d97706', '#7c3aed', '#0891b2', '#6b7280'],
    legend: { position: 'bottom' },
    stroke: { width: 0 },
  }

  const ranges: ReadonlyArray<{ label: string; test: (age: number) => boolean }> = [
    { label: t('filters.child'), test: (age) => age >= 0 && age <= 12 },
    { label: t('filters.teen'), test: (age) => age >= 13 && age <= 17 },
    { label: t('filters.adult'), test: (age) => age >= 18 && age <= 59 },
    { label: t('filters.senior'), test: (age) => age >= 60 },
  ]
  const ageCounts = ranges.map(
    (r) => people.filter((p) => p.age !== null && r.test(p.age)).length,
  )
  const barOptions: ApexOptions = {
    chart: { toolbar: { show: false } },
    xaxis: { categories: ranges.map((r) => r.label) },
    colors: ['#2563eb'],
    plotOptions: { bar: { borderRadius: 6, columnWidth: '45%' } },
    dataLabels: { enabled: false },
  }

  return (
    <div className="admin__card">
      <h4>{t('admin.dashboardTitle')}</h4>
      <div className="dashboard" style={{ marginTop: '1rem' }}>
        <div>
          <p className="filters__label" style={{ marginBottom: '0.5rem' }}>
            {t('admin.chartStatus')}
          </p>
          <Chart type="donut" series={donutSeries} options={donutOptions} height={260} />
        </div>
        <div>
          <p className="filters__label" style={{ marginBottom: '0.5rem' }}>
            {t('admin.chartAge')}
          </p>
          <Chart
            type="bar"
            series={[{ name: 'Personas', data: ageCounts }]}
            options={barOptions}
            height={260}
          />
        </div>
      </div>
    </div>
  )
}
