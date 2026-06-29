import { useQuery } from '@tanstack/react-query'
import { fetchStatusStats } from '@/features/people/api/people.api'

export function useStatusStats() {
  return useQuery({
    queryKey: ['statusStats'],
    queryFn: fetchStatusStats,
  })
}
