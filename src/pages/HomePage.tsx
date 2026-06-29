import { useSearchStore } from '@/features/search/store/searchStore'
import { SearchBar } from '@/features/search/components/SearchBar'
import { FiltersBar } from '@/features/search/components/FiltersBar'
import { ToggleList } from '@/features/search/components/ToggleList'
import { PeopleGrid } from '@/features/people/components/PeopleGrid'

export function HomePage() {
  const query = useSearchStore((s) => s.query)
  const showingFullList = useSearchStore((s) => s.showingFullList)
  const isActive = query.trim().length > 0 || showingFullList

  return (
    <>
      <section className="search">
        <SearchBar />
        {isActive && <FiltersBar />}
      </section>

      {isActive && <PeopleGrid />}

      <ToggleList />
    </>
  )
}
