import { useTranslation } from 'react-i18next'
import { ChevronDownIcon, SpinnerIcon } from '@/shared/ui/Icons'

export function LoadMore({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  const { t } = useTranslation()
  return (
    <div className="load-more">
      <button type="button" className="btn btn--secondary" onClick={onClick} disabled={loading}>
        {loading ? <SpinnerIcon className="btn__icon" /> : <ChevronDownIcon className="btn__icon" />}
        {loading ? t('search.loading') : t('search.loadMore')}
      </button>
    </div>
  )
}
