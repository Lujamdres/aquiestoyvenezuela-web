import { useTranslation } from 'react-i18next'
import { useSearchStore } from '../store/searchStore'
import { SearchIcon } from '@/shared/ui/Icons'

export function SearchBar() {
  const { t } = useTranslation()
  const inputText = useSearchStore((s) => s.inputText)
  const setInputText = useSearchStore((s) => s.setInputText)
  const setQuery = useSearchStore((s) => s.setQuery)
  const setShowingFullList = useSearchStore((s) => s.setShowingFullList)
  const resetAdvanced = useSearchStore((s) => s.resetAdvanced)
  const showingFullList = useSearchStore((s) => s.showingFullList)

  const runSearch = () => {
    setShowingFullList(false)
    setQuery(inputText.trim())
  }

  const onChange = (value: string) => {
    setInputText(value)
    if (value.trim() === '') {
      setQuery('')
      if (!showingFullList) resetAdvanced()
    }
  }

  return (
    <>
      <div className="search__bar">
        <input
          type="text"
          className="search__input"
          placeholder={t('search.placeholder')}
          value={inputText}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') runSearch()
          }}
        />
        <SearchIcon className="search__icon" />
      </div>

      {inputText.trim().length > 0 && (
        <div className="search__btn-wrapper">
          <button
            type="button"
            className="btn btn--primary btn--glow btn--block"
            onClick={runSearch}
          >
            <SearchIcon size={18} className="btn__icon" />
            {t('search.button')}
          </button>
        </div>
      )}
    </>
  )
}
