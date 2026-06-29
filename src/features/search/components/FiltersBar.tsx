import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/shared/ui/Select'
import { useSearchStore } from '../store/searchStore'
import { useStatusStats } from '@/features/people/hooks/useStatusStats'
import { useDebounce } from '@/shared/hooks/useDebounce'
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
          value={ageRange}
          onChange={(e) => setAgeRange(e.target.value as AgeRange)}
        >
          <option value="all">{t('filters.anyAge')}</option>
          <option value="child">{t('filters.child')}</option>
          <option value="teen">{t('filters.teen')}</option>
          <option value="adult">{t('filters.adult')}</option>
          <option value="senior">{t('filters.senior')}</option>
        </Select>
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.sortBy')}</span>
        <Select
          variant="filter"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOrder)}
        >
          <option value="recent">{t('filters.recent')}</option>
          <option value="nameAsc">{t('filters.nameAsc')}</option>
          <option value="ageAsc">{t('filters.ageAsc')}</option>
          <option value="ageDesc">{t('filters.ageDesc')}</option>
        </Select>
      </div>

      <div className="filters__group">
        <span className="filters__label">{t('filters.placeType')}</span>
        <Select
          variant="filter"
          value={placeType}
          onChange={(e) => setPlaceType(e.target.value as PlaceType)}
        >
          <option value="all">{t('filters.anyPlace')}</option>
          <option value="hospital">{t('filters.hospital')}</option>
          <option value="shelter">{t('filters.shelter')}</option>
        </Select>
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
