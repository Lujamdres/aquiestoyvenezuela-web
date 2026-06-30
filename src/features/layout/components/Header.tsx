import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { StatsCards } from '@/features/stats/components/StatsCards'

export function Header() {
  const { t } = useTranslation()
  return (
    <header className="header">
      <div className="header__logo">
        <Link to="/" className="header__link">
          <img src="/img/logo.png" alt={t('header.logoAlt')} className="header__img" />
        </Link>
        <div className="header__dots">
          <span className="header__dot header__dot--yellow" />
          <span className="header__dot header__dot--blue" />
          <span className="header__dot header__dot--red" />
        </div>
      </div>
      <p className="header__desc">{t('header.desc')}</p>
      <StatsCards />
    </header>
  )
}
