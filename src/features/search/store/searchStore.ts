import { create } from 'zustand'
import type {
  SearchCategory,
  StatusFilter,
  AgeRange,
  SortOrder,
  PlaceType,
} from '@/features/people/types/person'

interface SearchState {
  /** Live text in the search input. */
  inputText: string
  /** Submitted search query (Enter/button). Empty = no active search. */
  query: string
  category: SearchCategory
  status: StatusFilter
  ageRange: AgeRange
  sort: SortOrder
  placeType: PlaceType
  location: string
  /** True when the full directory is shown ("Ver lista"). */
  showingFullList: boolean

  setInputText: (v: string) => void
  setQuery: (v: string) => void
  setCategory: (v: SearchCategory) => void
  setStatus: (v: StatusFilter) => void
  setAgeRange: (v: AgeRange) => void
  setSort: (v: SortOrder) => void
  setPlaceType: (v: PlaceType) => void
  setLocation: (v: string) => void
  setShowingFullList: (v: boolean) => void
  /** Resets advanced filters (like the original triggerSearchOrListReset). */
  resetAdvanced: () => void
}

const advancedDefaults = {
  ageRange: 'all' as AgeRange,
  sort: 'recent' as SortOrder,
  placeType: 'all' as PlaceType,
  location: '',
}

export const useSearchStore = create<SearchState>((set) => ({
  inputText: '',
  query: '',
  category: 'all',
  status: 'all',
  ...advancedDefaults,
  showingFullList: false,

  setInputText: (inputText) => set({ inputText }),
  setQuery: (query) => set({ query }),
  setCategory: (category) => set({ category }),
  setStatus: (status) => set({ status }),
  setAgeRange: (ageRange) => set({ ageRange }),
  setSort: (sort) => set({ sort }),
  setPlaceType: (placeType) => set({ placeType }),
  setLocation: (location) => set({ location }),
  setShowingFullList: (showingFullList) => set({ showingFullList }),
  resetAdvanced: () => set({ ...advancedDefaults }),
}))
