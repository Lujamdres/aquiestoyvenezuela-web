import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createPerson,
  updatePersonStatus,
  deletePerson,
  importPeople,
} from '@/features/people/api/people.api'
import type { NewPerson, StatusUpdate, ImportRow } from '@/features/people/types/person'

function useInvalidatePeople() {
  const qc = useQueryClient()
  return () => {
    void qc.invalidateQueries({ queryKey: ['people'] })
    void qc.invalidateQueries({ queryKey: ['statusStats'] })
  }
}

export function useCreatePerson() {
  const invalidate = useInvalidatePeople()
  return useMutation({
    mutationFn: (input: NewPerson) => createPerson(input),
    onSuccess: invalidate,
  })
}

export function useUpdatePersonStatus() {
  const invalidate = useInvalidatePeople()
  return useMutation({
    mutationFn: ({ id, update }: { id: number; update: StatusUpdate }) =>
      updatePersonStatus(id, update),
    onSuccess: invalidate,
  })
}

export function useDeletePerson() {
  const invalidate = useInvalidatePeople()
  return useMutation({
    mutationFn: (id: number) => deletePerson(id),
    onSuccess: invalidate,
  })
}

export function useImportPeople() {
  const invalidate = useInvalidatePeople()
  return useMutation({
    mutationFn: (rows: ImportRow[]) => importPeople(rows),
    onSuccess: invalidate,
  })
}
