import { useTranslation } from 'react-i18next'
import { useThemeStore } from '../store/themeStore'
import { SunIcon, MoonIcon } from '@/shared/ui/Icons'

export function ThemeToggle() {
  const toggle = useThemeStore((s) => s.toggle)
  const { t } = useTranslation()
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={t('theme.toggle')}
      title={t('theme.toggle')}
    >
      <SunIcon className="theme-toggle__icon theme-toggle__icon--sun" />
      <MoonIcon className="theme-toggle__icon theme-toggle__icon--moon" />
    </button>
  )
}
