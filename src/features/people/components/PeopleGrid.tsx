import { useTranslation } from 'react-i18next'
import { usePeople } from '../hooks/usePeople'
import { useSearchStore } from '@/features/search/store/searchStore'
import { PersonCard } from './PersonCard'
import { EmptyState } from './EmptyState'
import { InlineReportForm } from './InlineReportForm'
import { LoadMore } from './LoadMore'
import { SpinnerIcon } from '@/shared/ui/Icons'

export function PeopleGrid() {
  const { t } = useTranslation()
  const query = useSearchStore((s) => s.query)
  const { people, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = usePeople()

  if (isLoading) {
    return (
      <div className="empty-state">
        <SpinnerIcon size={28} />
        <p style={{ marginTop: '0.75rem' }}>{t('search.loading')}</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="empty-state">
        <p>{t('toast.errorQuery')}</p>
      </div>
    )
  }

  if (people.length === 0) {
    if (query.trim()) {
      return (
        <div className="inline-report">
          <InlineReportForm key={query.trim()} query={query.trim()} />
        </div>
      )
    }
    return (
      <div className="cards">
        <EmptyState />
      </div>
    )
  }

  return (
    <>
      <div className="cards">
        {people.map((person) => (
          <PersonCard key={person.id} person={person} />
        ))}
      </div>
      {hasNextPage && <LoadMore onClick={() => void fetchNextPage()} loading={isFetchingNextPage} />}
    </>
  )
}
