import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import es from '@/shared/i18n/locales/es.json'

/**
 * i18next configured with Spanish. Infrastructure is ready for more languages:
 * add `src/shared/i18n/locales/<lng>.json` and register it in `resources`.
 */
void i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
  },
  lng: 'es',
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

export default i18n
