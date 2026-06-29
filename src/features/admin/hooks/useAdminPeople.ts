import { useQuery } from '@tanstack/react-query'
import { fetchPeople } from '@/features/people/api/people.api'
import type { PersonFilters } from '@/features/people/types/person'

const ADMIN_FILTERS: PersonFilters = {
  query: '',
  category: 'all',
  status: 'all',
  ageRange: 'all',
  sort: 'recent',
  placeType: 'all',
  location: '',
}

/** Loads a wide batch of people for the admin table/charts. Shares the
 *  ['people'] key prefix so it's invalidated by mutations. */
export function useAdminPeople() {
  return useQuery({
    queryKey: ['people', 'admin-all'],
    queryFn: () => fetchPeople(ADMIN_FILTERS, 0, 1000),
  })
}
