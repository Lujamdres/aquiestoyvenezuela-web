import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="footer">
      <p>{t('footer')}</p>
      <p style={{ marginTop: '0.5rem' }}>
        <Link to="/admin" className="share__report-link">
          {t('admin.login')}
        </Link>
      </p>
    </footer>
  )
}
