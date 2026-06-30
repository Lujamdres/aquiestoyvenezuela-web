import { create } from 'zustand'
import type { Person } from '@/features/people/types/person'

interface ModalState {
  reportOpen: boolean
  loginOpen: boolean
  detailsPerson: Person | null
  statusPerson: Person | null

  openReport: () => void
  closeReport: () => void
  openLogin: () => void
  closeLogin: () => void
  openDetails: (person: Person) => void
  closeDetails: () => void
  openStatus: (person: Person) => void
  closeStatus: () => void
}

/** Mounts all modals once; they are controlled through this store. */
export const useModalStore = create<ModalState>((set) => ({
  reportOpen: false,
  loginOpen: false,
  detailsPerson: null,
  statusPerson: null,

  openReport: () => set({ reportOpen: true }),
  closeReport: () => set({ reportOpen: false }),
  openLogin: () => set({ loginOpen: true }),
  closeLogin: () => set({ loginOpen: false }),
  openDetails: (detailsPerson) => set({ detailsPerson }),
  closeDetails: () => set({ detailsPerson: null }),
  openStatus: (statusPerson) => set({ statusPerson }),
  closeStatus: () => set({ statusPerson: null }),
}))
