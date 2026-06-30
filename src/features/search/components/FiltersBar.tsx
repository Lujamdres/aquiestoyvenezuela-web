import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/ui/Select'
import { useSearchStore } from '../store/searchStore'
import { useStatusStats } from '@/features/people/hooks/useStatusStats'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useTranslatedOptions } from '@/shared/hooks/useTranslatedOptions'
import {
  AGE_RANGE_VALUES,
  AGE_RANGE_LABEL_KEYS,
  SORT_VALUES,
  SORT_LABEL_KEYS,
  PLACE_TYPE_VALUES,
  PLACE_TYPE_LABEL_KEYS,
} from '../constants/filterOptions'
import type { SearchCategory, AgeRange, SortOrder, PlaceType } from '@/features/people/types/person'

const CATEGORIES: ReadonlyArray<[SearchCategory, string]> = [
  ['all', 'filters.all'],
  ['idNumber', 'filters.cedula'],
  ['name', 'filters.nombre'],
  ['lastName', 'filters.apellido'],
]

export function FiltersBar() {
  const { t } = useTranslation()
  const category = useSearchStore((s) => s.category)
  const status = useSearchStore((s) => s.status)
  const ageRange = useSearchStore((s) => s.ageRange)
  const sort = useSearchStore((s) => s.sort)
  const placeType = useSearchStore((s) => s.placeType)
  const location = useSearchStore((s) => s.location)
  const setCategory = useSearchStore((s) => s.setCategory)
  const setStatus = useSearchStore((s) => s.setStatus)
  const setAgeRange = useSearchStore((s) => s.setAgeRange)
  const setSort = useSearchStore((s) => s.setSort)
  const setPlaceType = useSearchStore((s) => s.setPlaceType)
  const setLocation = useSearchStore((s) => s.setLocation)

  const { data: stats } = useStatusStats()
  const statuses = stats?.byStatus ?? []

  const ageOptions = useTranslatedOptions(AGE_RANGE_VALUES, AGE_RANGE_LABEL_KEYS)
  const sortOptions = useTranslatedOptions(SORT_VALUES, SORT_LABEL_KEYS)
  const placeOptions = useTranslatedOptions(PLACE_TYPE_VALUES, PLACE_TYPE_LABEL_KEYS)

  // Location with debounce (like the original).
  const [loc, setLoc] = useState(location)
  const debouncedLoc = useDebounce(loc, 400)
  useEffect(() => {
    setLocation(debouncedLoc.trim())
  }, [debouncedLoc, setLocation])

  return (
    <div className="filters">
      <div className="filters__group">
        <span className="filters__label">{t('filters.findBy')}</span>
        <div className="filters__chips">
          {CATEGORIES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`filters__chip ${category === value ? 'filters__chip--active' : ''}`}
              onClick={() => setCategory(value)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.status')}</span>
        <div className="filters__chips">
          <button
            type="button"
            className={`filters__chip ${status === 'all' ? 'filters__chip--active' : ''}`}
            onClick={() => setStatus('all')}
          >
            {t('filters.statusAll')}
          </button>
          {statuses.map(({ status: value }) => (
            <button
              key={value}
              type="button"
              className={`filters__chip ${status === value ? 'filters__chip--active' : ''}`}
              onClick={() => setStatus(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.age')}</span>
        <Select
          variant="filter"
          options={ageOptions}
          value={ageRange}
          onChange={(val) => setAgeRange(val as AgeRange)}
        />
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.sortBy')}</span>
        <Select
          variant="filter"
          options={sortOptions}
          value={sort}
          onChange={(val) => setSort(val as SortOrder)}
        />
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.placeType')}</span>
        <Select
          variant="filter"
          options={placeOptions}
          value={placeType}
          onChange={(val) => setPlaceType(val as PlaceType)}
        />
      </div>

      <div className="filters__group filters__group--wide">
        <span className="filters__label">{t('filters.specificLocation')}</span>
        <input
          type="text"
          className="filters__input"
          placeholder={t('filters.locationPlaceholder')}
          value={loc}
          onChange={(e) => setLoc(e.target.value)}
        />
      </div>
    </div>
  )
}
