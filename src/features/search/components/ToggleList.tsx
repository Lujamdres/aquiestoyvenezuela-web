import { useTranslation } from 'react-i18next'
import { useSearchStore } from '../store/searchStore'
import { ListIcon } from '@/shared/ui/Icons'

export function ToggleList() {
  const { t } = useTranslation()
  const showingFullList = useSearchStore((s) => s.showingFullList)
  const setShowingFullList = useSearchStore((s) => s.setShowingFullList)
  const setQuery = useSearchStore((s) => s.setQuery)
  const setInputText = useSearchStore((s) => s.setInputText)
  const resetAdvanced = useSearchStore((s) => s.resetAdvanced)

  const onToggle = () => {
    const next = !showingFullList
    setShowingFullList(next)
    if (next) {
      setInputText('')
      setQuery('')
    } else {
      setQuery('')
      resetAdvanced()
    }
  }

  return (
    <div className="toggle-list">
      <button type="button" className="btn btn--secondary" onClick={onToggle}>
        <ListIcon className="btn__icon" />
        {showingFullList ? t('search.hideList') : t('search.toggleList')}
      </button>
    </div>
  )
}
