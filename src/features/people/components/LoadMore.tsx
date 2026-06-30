import { useTranslation } from 'react-i18next'
import { ChevronDownIcon, SpinnerIcon } from '@/shared/ui/Icons'
import { Button } from '@/shared/ui/Button'

export function LoadMore({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="load-more">
      <Button variant="secondary" onClick={onClick} loading={loading}>
        {loading ? <SpinnerIcon className="btn__icon" /> : <ChevronDownIcon className="btn__icon" />}
        {loading ? t('search.loading') : t('search.loadMore')}
      </Button>
    </div>
  )
}
