import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import type { Person } from '../types/person'
import { useAuthStore } from '@/features/admin/store/authStore'
import { useModalStore } from '@/app/modalStore'
import { useDeletePerson } from '../hooks/usePersonMutations'
import { formatDate, getInitials } from '@/shared/utils/date'
import { statusBadgeClass } from '@/shared/utils/status'

export function PersonCard({ person }: { person: Person }) {
  const { t } = useTranslation()
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const openDetails = useModalStore((s) => s.openDetails)
  const openStatus = useModalStore((s) => s.openStatus)
  const del = useDeletePerson()
  const initials = getInitials(person.name)

  const onDelete = () => {
    if (!window.confirm(t('toast.confirmDelete', { nombre: person.name }))) return
    del.mutate(person.id, {
      onSuccess: () => toast.success(t('toast.deleteSuccess')),
      onError: () => toast.error(t('toast.errorDelete')),
    })
  }

  return (
    <div className="card" onClick={() => openDetails(person)}>
      <div className={`card__image ${person.photoUrl ? '' : 'card__image--placeholder'}`}>
        {person.photoUrl ? (
          <img src={person.photoUrl} alt={person.name} />
        ) : (
          <span className="card__initials">{initials}</span>
        )}
      </div>

      <div className="card__body">
        <h3 className="card__name" title={person.name}>
          {person.name}
        </h3>
        <div className="card__badges">
          <span className={`card__status ${statusBadgeClass(person.status)}`}>{person.status}</span>
          {person.isMinor && (
            <span className="card__status card__status--minor">🧒 {t('card.minor')}</span>
          )}
        </div>

        {person.idNumber && (
          <p className="card__info">
            📌 {t('card.cedula')}: {person.idNumber}
          </p>
        )}
        {person.age != null && (
          <p className="card__info">
            🎂 {t('card.age')}: {person.age} {t('card.years')}
          </p>
        )}
        {person.lastLocation && (
          <p className="card__info">
            📍 {t('card.lastLocation')}: {person.lastLocation}
          </p>
        )}

        {person.status === 'Encontrado' && (
          <>
            <p className="card__info card__found">
              ✅ {t('card.located')}: {person.foundLocation || t('card.notSpecified')}
            </p>
            {person.foundBy && (
              <p className="card__info" style={{ fontSize: '0.85rem' }}>
                {t('card.by')}: {person.foundBy} (C.I. {person.foundByIdNumber || 'N/A'})
              </p>
            )}
          </>
        )}

        {person.notes && <p className="card__info card__note">“{person.notes}”</p>}
      </div>

      <div className="card__footer">
        <p className="card__date">
          {t('card.reportedAt')}: {formatDate(person.reportedAt)}
        </p>
        {isAdmin && (
          <div className="card__actions">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={(e) => {
                e.stopPropagation()
                openStatus(person)
              }}
            >
              {t('card.updateStatus')}
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
            >
              {t('card.delete')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
