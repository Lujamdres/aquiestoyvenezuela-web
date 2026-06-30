import { useTranslation } from 'react-i18next'
import { useSearchStore } from '../store/searchStore'
import { ListIcon } from '@/shared/ui/Icons'
import { Button } from '@/shared/ui/Button'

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
      <Button variant="secondary" onClick={onToggle}>
        <ListIcon className="btn__icon" />
        {showingFullList ? t('search.hideList') : t('search.toggleList')}
      </Button>
    </div>
  )
}
