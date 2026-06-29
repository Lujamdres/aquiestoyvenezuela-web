import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchPeople, PAGE_SIZE } from '@/features/people/api/people.api'
import { useSearchStore } from '@/features/search/store/searchStore'
import type { PersonFilters } from '@/features/people/types/person'

/**
 * Paginated people list with "load more" (useInfiniteQuery). Runs only when
 * there's an active search or the full directory is shown.
 */
export function usePeople() {
  const query = useSearchStore((s) => s.query)
  const category = useSearchStore((s) => s.category)
  const status = useSearchStore((s) => s.status)
  const ageRange = useSearchStore((s) => s.ageRange)
  const sort = useSearchStore((s) => s.sort)
  const placeType = useSearchStore((s) => s.placeType)
  const location = useSearchStore((s) => s.location)
  const showingFullList = useSearchStore((s) => s.showingFullList)

  const filters: PersonFilters = { query, category, status, ageRange, sort, placeType, location }
  const isActive = query.trim().length > 0 || showingFullList

  const result = useInfiniteQuery({
    queryKey: ['people', filters],
    queryFn: ({ pageParam }) => fetchPeople(filters, pageParam, PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length * PAGE_SIZE : undefined,
    enabled: isActive,
  })

  const people = result.data?.pages.flat() ?? []
  return { ...result, people, isActive }
}
