import type { AgeRange, SortOrder, PlaceType } from '@/features/people/types/person'

/**
 * Typed value lists + i18n label keys for the search filter dropdowns.
 * Kept separate from the component so the value sets stay in one place and
 * each value is guaranteed (via `Record`) to have a translation key.
 */

export const AGE_RANGE_VALUES = ['all', 'child', 'teen', 'adult', 'senior'] as const
export const AGE_RANGE_LABEL_KEYS: Record<AgeRange, string> = {
  all: 'filters.anyAge',
  child: 'filters.child',
  teen: 'filters.teen',
  adult: 'filters.adult',
  senior: 'filters.senior',
}

export const SORT_VALUES = ['recent', 'nameAsc', 'ageAsc', 'ageDesc'] as const
export const SORT_LABEL_KEYS: Record<SortOrder, string> = {
  recent: 'filters.recent',
  nameAsc: 'filters.nameAsc',
  ageAsc: 'filters.ageAsc',
  ageDesc: 'filters.ageDesc',
}

export const PLACE_TYPE_VALUES = ['all', 'hospital', 'shelter'] as const
export const PLACE_TYPE_LABEL_KEYS: Record<PlaceType, string> = {
  all: 'filters.anyPlace',
  hospital: 'filters.hospital',
  shelter: 'filters.shelter',
}
