import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal } from '@/shared/ui/Modal'
import { useModalStore } from '@/app/modalStore'
import { ShareButtons } from './ShareButtons'
import { WhatsappIcon } from '@/shared/ui/Icons'
import { formatDate } from '@/shared/utils/date'
import { maskPhone } from '@/shared/utils/phone'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { WHATSAPP_PHONE } from '@/shared/lib/env'

export function PersonDetailsModal() {
  const { t } = useTranslation()
  const person = useModalStore((s) => s.detailsPerson)
  const close = useModalStore((s) => s.closeDetails)
  const [showPhone, setShowPhone] = useState(false)

  if (!person) return null

  const isMissing = person.status === 'Desaparecido'

  let waText =
    `Hola, tengo información sobre la persona reportada como Desaparecida:\n` +
    `- Nombre: ${person.name}\n` +
    `- Cédula: ${person.idNumber ?? 'N/D'}\n`
  if (person.age) waText += `- Edad: ${person.age} años\n`
  if (person.lastLocation) waText += `- Última ubicación: ${person.lastLocation}\n`
  waText += `\nInformación sobre su paradero / estado: `
  const waHref = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(waText)}`

  const errorText = `Hola, quiero reportar un error en la información sobre el perfil de: ${person.name} (C.I. ${person.idNumber ?? 'N/D'}). La información correcta es: `
  const errorHref = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(errorText)}`

  return (
    <Modal open title={t('details.title')} onClose={close}>
      <div className="modal__body--scroll">
        <div className="details__head">
          <h2 className="details__name">{person.name}</h2>
          <StatusBadge
            status={person.status}
            isMinor={person.isMinor}
            style={{ fontSize: '1rem', padding: '0.35rem 1rem' }}
            minorStyle={{ fontSize: '0.9rem', marginLeft: '0.5rem' }}
          />
        </div>

        <div className="details__panel">
          <div className="details__grid">
            {person.idNumber && (
              <p className="card__info">
                <strong>{t('details.cedula')}:</strong> {person.idNumber}
              </p>
            )}
            {person.age != null && (
              <p className="card__info">
                <strong>{t('details.age')}:</strong> {person.age} {t('card.years')}
              </p>
            )}
            {person.contactPhone && (
              <p className="card__info">
                <strong>{t('details.phone')}:</strong>{' '}
                {showPhone ? person.contactPhone : maskPhone(person.contactPhone)}{' '}
                <button
                  type="button"
                  onClick={() => setShowPhone((s) => !s)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    textDecoration: 'underline',
                    padding: 0,
                    marginLeft: '0.5rem',
                  }}
                >
                  {showPhone ? t('details.hidePhone') : t('details.showPhone')}
                </button>
              </p>
            )}
            {person.lastLocation && (
              <p className="card__info">
                <strong>{t('details.lastLocation')}:</strong> {person.lastLocation}
              </p>
            )}
            <p className="card__info">
              <strong>{t('details.reportDate')}:</strong> {formatDate(person.reportedAt)}
            </p>

            {person.status === 'Encontrado' && (
              <div className="details__found">
                <p className="card__info card__found" style={{ fontWeight: 600 }}>
                  ✅ {t('details.located')}: {person.foundLocation || t('card.notSpecified')}
                </p>
                {person.foundBy && (
                  <p className="card__info">
                    <strong>{t('details.foundBy')}:</strong> {person.foundBy}
                  </p>
                )}
              </div>
            )}

            {person.notes && (
              <div style={{ marginTop: '0.5rem' }}>
                <p className="card__info">
                  <strong>{t('details.observations')}:</strong>
                </p>
                <div className="details__note">{person.notes}</div>
              </div>
            )}
          </div>
        </div>

        {isMissing && (
          <div className="details__wa">
            <a href={waHref} target="_blank" rel="noreferrer" className="btn btn--share btn--whatsapp">
              <WhatsappIcon className="btn__icon" /> {t('details.whatsapp')}
            </a>
          </div>
        )}

        <div className="share">
          <h4 className="share__title">{t('details.shareTitle')}</h4>
          <ShareButtons person={person} />
          <a href={errorHref} target="_blank" rel="noreferrer" className="share__report-link">
            {t('details.reportError')}
          </a>
        </div>
      </div>
    </Modal>
  )
}
